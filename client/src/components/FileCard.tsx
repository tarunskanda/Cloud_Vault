import { useState } from "react";
import {
  FileText,
  Image,
  Film,
  Music,
  FileArchive,
  File,
  Pencil,
  Trash2,
  MoreVertical,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FileMetadata } from "@shared/schema";
import { cn } from "@/lib/utils";

interface FileCardProps {
  file: FileMetadata;
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
}

function getFileIcon(type: string | undefined) {
  // Handle undefined or null type
  if (!type) return File;
  
  if (type.startsWith("image/")) return Image;
  if (type.startsWith("video/")) return Film;
  if (type.startsWith("audio/")) return Music;
  if (type.includes("pdf") || type.includes("document") || type.includes("text"))
    return FileText;
  if (type.includes("zip") || type.includes("rar") || type.includes("archive"))
    return FileArchive;
  return File;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (minutes > 0) return `${minutes} min${minutes > 1 ? "s" : ""} ago`;
  return "Just now";
}

export function FileCard({ file, onRename, onDelete }: FileCardProps) {
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [newName, setNewName] = useState(file.name);
  const [isHovered, setIsHovered] = useState(false);

  const IconComponent = getFileIcon(file.type);

  const handleRename = () => {
    if (newName.trim() && newName !== file.name) {
      console.log('✏️ Renaming file to:', newName);
      onRename(file.id, newName.trim());
    }
    setIsRenameOpen(false);
  };

  const handleDelete = () => {
    console.log('🗑️ Deleting file:', file.name);
    onDelete(file.id);
    setIsDeleteOpen(false);
  };

  const handleDownload = () => {
    console.log('⬇️ Downloading file:', file.name);
    try {
      const link = document.createElement('a');
      link.href = file.data;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      console.log('✅ Download initiated');
    } catch (error) {
      console.error('❌ Download failed:', error);
    }
  };

  return (
    <>
      <div
        className={cn(
          "group relative flex flex-col items-center p-4 rounded-lg bg-card border border-card-border transition-all duration-200",
          "hover:shadow-md"
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        data-testid={`file-card-${file.id}`}
      >
        <div
          className={cn(
            "absolute top-2 right-2 transition-opacity duration-200",
            isHovered ? "opacity-100" : "opacity-0"
          )}
          style={{ visibility: isHovered ? "visible" : "hidden" }}
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                data-testid={`button-file-menu-${file.id}`}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleDownload}
                data-testid={`button-download-${file.id}`}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setNewName(file.name);
                  setIsRenameOpen(true);
                }}
                data-testid={`button-rename-${file.id}`}
              >
                <Pencil className="mr-2 h-4 w-4" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setIsDeleteOpen(true)}
                className="text-destructive focus:text-destructive"
                data-testid={`button-delete-${file.id}`}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center justify-center w-16 h-16 mb-3 rounded-lg bg-muted">
          <IconComponent className="h-8 w-8 text-muted-foreground" />
        </div>

        <p
          className="w-full text-center text-[15px] font-medium truncate px-1"
          title={file.name}
          data-testid={`text-filename-${file.id}`}
        >
          {file.name}
        </p>

        <div className="flex items-center justify-between w-full mt-2 text-sm text-muted-foreground">
          <span data-testid={`text-filesize-${file.id}`}>
            {formatFileSize(file.size)}
          </span>
          <span data-testid={`text-filedate-${file.id}`}>
            {formatRelativeTime(file.timestamp)}
          </span>
        </div>
      </div>

      <Dialog open={isRenameOpen} onOpenChange={setIsRenameOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rename File</DialogTitle>
            <DialogDescription>
              Enter a new name for this file.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">File name</Label>
              <Input
                id="name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleRename();
                  }
                }}
                data-testid="input-rename"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsRenameOpen(false)}
              data-testid="button-rename-cancel"
            >
              Cancel
            </Button>
            <Button onClick={handleRename} data-testid="button-rename-save">
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete File</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{file.name}"? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-delete-cancel">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-delete-confirm"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}