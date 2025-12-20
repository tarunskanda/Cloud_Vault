import { useState, useCallback, useRef } from "react";
import { CloudUpload } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFilesSelected: (files: File[]) => void;
  isUploading: boolean;
  uploadProgress: number;
}

export function UploadZone({
  onFilesSelected,
  isUploading,
  uploadProgress,
}: UploadZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragActive(false);

      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        onFilesSelected(files);
      }
    },
    [onFilesSelected]
  );

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onFilesSelected(files);
    }
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div
      className={cn(
        "relative mx-auto max-w-2xl min-h-[280px] rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-4 p-8 transition-all duration-200 cursor-pointer",
        isDragActive
          ? "border-primary bg-primary/5 scale-[1.02]"
          : "border-muted-foreground/30 hover:border-muted-foreground/50 hover:bg-muted/30",
        isUploading && "pointer-events-none opacity-70"
      )}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleClick();
        }
      }}
      aria-label="Upload files by dragging and dropping or clicking"
      data-testid="upload-zone"
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleChange}
        data-testid="input-file-upload"
      />

      <div
        className={cn(
          "rounded-full p-4 transition-colors",
          isDragActive ? "bg-primary/10" : "bg-muted"
        )}
      >
        <CloudUpload
          className={cn(
            "h-12 w-12 transition-colors",
            isDragActive ? "text-primary" : "text-muted-foreground"
          )}
        />
      </div>

      {isUploading ? (
        <div className="flex flex-col items-center gap-2">
          <p className="text-lg font-medium">Uploading...</p>
          <div className="w-48 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <p className="text-sm text-muted-foreground">{uploadProgress}%</p>
        </div>
      ) : (
        <>
          <div className="text-center">
            <p className="text-lg font-medium">Drag & drop files here</p>
            <p className="text-sm text-muted-foreground mt-1">
              or click to browse
            </p>
          </div>
        </>
      )}
    </div>
  );
}
