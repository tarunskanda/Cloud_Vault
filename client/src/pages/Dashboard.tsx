import { useCallback, useRef, useEffect, useState } from "react";
import { useUser, UserButton } from "@clerk/clerk-react";
import { CloudUpload, X, Check, Upload } from "lucide-react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UploadZone } from "@/components/UploadZone";
import { FileList } from "@/components/FileList";
import { useFileStore } from "@/stores/fileStore";
import { useToast } from "@/hooks/use-toast";
import {
  uploadFile,
  fetchUserFiles,
  renameFile,
  deleteFile,
} from "@/lib/fileService";

// Custom confirmation toast component
const ConfirmationToast = ({ fileName, onConfirm, onCancel }: { fileName: string; onConfirm: () => void; onCancel: () => void }) => (
  <div className="flex flex-col gap-3 p-1">
    <div className="flex items-start gap-2">
      <div className="rounded-full bg-amber-500/10 p-2">
        <Upload className="h-4 w-4 text-amber-500" />
      </div>
      <div className="flex-1">
        <p className="font-semibold text-sm">File Already Exists</p>
        <p className="text-sm text-muted-foreground mt-1">
          "{fileName}" already exists. Do you want to overwrite it?
        </p>
      </div>
    </div>
    <div className="flex gap-2 justify-end">
      <button
        onClick={onCancel}
        className="px-4 py-2 text-sm font-medium rounded-lg bg-secondary hover:bg-secondary/80 transition-colors flex items-center gap-2"
      >
        <X className="h-3.5 w-3.5" />
        Skip
      </button>
      <button
        onClick={onConfirm}
        className="px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center gap-2"
      >
        <Check className="h-3.5 w-3.5" />
        Overwrite
      </button>
    </div>
  </div>
);

export default function Dashboard() {
  const { user } = useUser();
  const { toast } = useToast();
  const uploadRef = useRef<HTMLDivElement>(null);

  const {
    files,
    isLoading,
    isUploading,
    uploadProgress,
    setFiles,
    addFile,
    removeFile,
    updateFile,
    getFile,
    setLoading,
    setUploading,
    setUploadProgress,
  } = useFileStore();

  // Promise-based confirmation dialog using toast
  const askOverwrite = (fileName: string) => {
    return new Promise<string>((resolve) => {
      const { dismiss } = toast({
        duration: Infinity,
        description: (
          <ConfirmationToast
            fileName={fileName}
            onConfirm={() => {
              dismiss();
              resolve("overwrite");
            }}
            onCancel={() => {
              dismiss();
              resolve("skip");
            }}
          />
        ),
      });
    });
  };

  useEffect(() => {
    const loadFiles = async () => {
      if (!user?.id) return;
      setLoading(true);
      try {
        const userFiles = await fetchUserFiles(user.id);
        setFiles(userFiles);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Failed to load your files. Please try again.";
        toast({
          title: "Error",
          description: message,
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadFiles();
  }, [user?.id, setFiles, setLoading, toast]);

  const handleFilesSelected = useCallback(
    async (selectedFiles: File[]) => {
      if (!user?.id) return;

      console.log('🔍 Checking for duplicate files...');
      
      const existingFileMap = new Map(files.map(f => [f.name, f]));
      
      setUploading(true);
      setUploadProgress(0);

      let successCount = 0;
      let processedCount = 0;

      for (const file of selectedFiles) {
        try {
          const existingFile = existingFileMap.get(file.name);
          
          if (existingFile) {
            console.log('⚠️ Duplicate found:', file.name);
            
            const decision = await askOverwrite(file.name);
            
            if (decision === "overwrite") {
              console.log('🗑️ Deleting old file...');
              await deleteFile(existingFile.id, user.id);
              removeFile(existingFile.id);
              
              console.log('📤 Uploading new version...');
              const uploadedFile = await uploadFile(file, user.id);
              addFile(uploadedFile);
              successCount++;
              console.log('✅ File replaced successfully');
            } else {
              console.log('⏭️ Skipped:', file.name);
            }
          } else {
            console.log('📤 Uploading new file:', file.name);
            const uploadedFile = await uploadFile(file, user.id);
            addFile(uploadedFile);
            successCount++;
            console.log('✅ Uploaded:', file.name);
          }

          processedCount++;
          const progress = Math.round((processedCount / selectedFiles.length) * 100);
          setUploadProgress(progress);
          
        } catch (error) {
          const message = error instanceof Error ? error.message : `Failed to upload ${file.name}. Please try again.`;
          toast({
            title: "Upload Failed",
            description: message,
            variant: "destructive",
          });
        }
      }

      setUploading(false);
      setUploadProgress(0);

      if (successCount > 0) {
        toast({
          title: "✨ Upload Complete",
          description: `Successfully uploaded ${successCount} file${successCount > 1 ? "s" : ""}.`,
        });
      }

      console.log('✅ All files processed!');
    },
    [user?.id, files, addFile, removeFile, setUploading, setUploadProgress, toast]
  );

  const handleRename = useCallback(
    async (id: string, newName: string) => {
      if (!user?.id) {
        console.error('❌ User not authenticated');
        return;
      }

      try {
        console.log('✏️ Renaming file:', id, 'to', newName);
        await renameFile(id, newName, user.id);
        updateFile(id, { name: newName });
        console.log('✅ File renamed successfully');
        toast({
          title: "✨ Renamed Successfully",
          description: `File renamed to "${newName}"`,
        });
      } catch (error) {
        console.error('❌ Rename failed:', error);
        const message = error instanceof Error ? error.message : "Failed to rename the file. Please try again.";
        toast({
          title: "Rename Failed",
          description: message,
          variant: "destructive",
        });
      }
    },
    [user?.id, updateFile, toast]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (!user?.id) {
        console.error('❌ User not authenticated');
        return;
      }

      const file = getFile(id);
      try {
        console.log('🗑️ Deleting file:', id);
        await deleteFile(id, user.id);
        removeFile(id);
        console.log('✅ File deleted successfully');
        toast({
          title: "🗑️ File Deleted",
          description: "Your file has been deleted successfully.",
        });
      } catch (error) {
        console.error('❌ Delete failed:', error);
        const message = error instanceof Error ? error.message : "Failed to delete the file. Please try again.";
        toast({
          title: "Delete Failed",
          description: message,
          variant: "destructive",
        });
      }
    },
    [user?.id, getFile, removeFile, toast]
  );

  const scrollToUpload = () => {
    uploadRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto h-full flex items-center justify-between gap-4 px-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <CloudUpload className="h-7 w-7 text-primary" />
            <span className="text-xl font-semibold">CloudVault</span>
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "w-9 h-9",
                },
              }}
            />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" data-testid="text-welcome">
            Welcome, {user?.firstName || "User"}
          </h1>
          <p className="text-muted-foreground">
            Manage your files securely in the cloud
          </p>
          
          {/* File Count Display */}
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg border border-primary/20">
            <CloudUpload className="h-4 w-4" />
            <span className="font-medium">
              {files.length} {files.length === 1 ? 'file' : 'files'} stored
            </span>
          </div>
        </div>

        <div ref={uploadRef} className="mb-12">
          <UploadZone
            onFilesSelected={handleFilesSelected}
            isUploading={isUploading}
            uploadProgress={uploadProgress}
          />
        </div>

        <FileList
          files={files}
          isLoading={isLoading}
          onRename={handleRename}
          onDelete={handleDelete}
          onUploadClick={scrollToUpload}
        />
      </main>
    </div>
  );
}