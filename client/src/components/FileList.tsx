import { CloudUpload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileCard } from "./FileCard";
import type { FileMetadata } from "@shared/schema";

interface FileListProps {
  files: FileMetadata[];
  isLoading: boolean;
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
  onUploadClick: () => void;
}

export function FileList({
  files,
  isLoading,
  onRename,
  onDelete,
  onUploadClick,
}: FileListProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
        <p className="text-muted-foreground">Loading your files...</p>
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <div className="rounded-full p-6 bg-muted">
          <CloudUpload className="h-16 w-16 text-muted-foreground" />
        </div>
        <div className="text-center">
          <h3 className="text-xl font-semibold mb-1">No files yet</h3>
          <p className="text-muted-foreground mb-4">
            Upload your first file to get started
          </p>
          <Button onClick={onUploadClick} data-testid="button-upload-first">
            <CloudUpload className="mr-2 h-4 w-4" />
            Upload File
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <h2 className="text-2xl font-semibold">Your Files</h2>
        <Badge variant="secondary" className="text-sm" data-testid="badge-file-count">
          {files.length} file{files.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      <div
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
        data-testid="file-grid"
      >
        {files.map((file) => (
          <FileCard
            key={file.id}
            file={file}
            onRename={onRename}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
