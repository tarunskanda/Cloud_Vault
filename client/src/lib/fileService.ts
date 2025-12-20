import { database } from './firebase';
import { ref, push, set, get, remove, update } from 'firebase/database';
import type { FileMetadata, InsertFileMetadata } from '@shared/schema';

// Upload file with base64 encoding
export async function uploadFile(
  file: File,
  userId: string
): Promise<FileMetadata> {
  console.log('📤 Starting upload process...');
  console.log('📁 File:', file.name);
  console.log('📏 Size:', (file.size / 1024).toFixed(2), 'KB');
  
  // Check file size (5MB limit for base64)
  const MAX_SIZE = 5 * 1024 * 1024;
  if (file.size > MAX_SIZE) {
    console.error('❌ File too large:', file.size, 'bytes (max 5MB)');
    throw new Error('File size exceeds 5MB limit');
  }

  if (!database) {
    console.error('❌ Firebase database not initialized');
    throw new Error('Firebase is not configured. Please set up your Firebase credentials.');
  }

  console.log('✅ Size check passed');
  console.log('🔄 Reading file...');

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    // Track reading progress
    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        const progress = (event.loaded / event.total) * 100;
        console.log('📖 Reading progress:', progress.toFixed(1) + '%');
      }
    };
    
    reader.onload = async () => {
      try {
        console.log('✅ File read complete');
        console.log('🔐 Encoding to base64...');
        
        const base64Data = reader.result as string;
        console.log('✅ Base64 encoding complete');
        console.log('📦 Encoded size:', (base64Data.length / 1024).toFixed(2), 'KB');
        
        const fileData: InsertFileMetadata = {
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: file.size,
          data: base64Data,
          timestamp: Date.now(),
          userId: userId,
        };

        console.log('💾 Saving to Firebase database...');
        const filesRef = ref(database!, `files/${userId}`);
        const newFileRef = push(filesRef);
        
        await set(newFileRef, fileData);
        
        console.log('✅ Upload successful!');
        console.log('🆔 File ID:', newFileRef.key);

        resolve({
          id: newFileRef.key!,
          ...fileData,
        });
      } catch (error) {
        console.error('❌ Upload failed during save:', error);
        if (error instanceof Error) {
          console.error('Error message:', error.message);
          console.error('Error stack:', error.stack);
        }
        reject(error);
      }
    };

    reader.onerror = () => {
      console.error('❌ File reading failed:', reader.error);
      reject(reader.error);
    };

    // Start reading the file
    reader.readAsDataURL(file);
  });
}

// Get all files for a user (alias for compatibility)
export async function fetchUserFiles(userId: string): Promise<FileMetadata[]> {
  return getUserFiles(userId);
}

// Get all files for a user
export async function getUserFiles(userId: string): Promise<FileMetadata[]> {
  console.log('📥 Fetching files for user:', userId);
  
  if (!database) {
    console.error('❌ Firebase database not initialized');
    throw new Error('Firebase is not configured. Please set up your Firebase credentials.');
  }

  try {
    const filesRef = ref(database!, `files/${userId}`);
    const snapshot = await get(filesRef);
    
    if (!snapshot.exists()) {
      console.log('📭 No files found for user');
      return [];
    }

    const files: FileMetadata[] = [];
    snapshot.forEach((childSnapshot) => {
      const data = childSnapshot.val();
      files.push({
        id: childSnapshot.key!,
        name: data.name,
        type: data.type,
        size: data.size,
        data: data.data,
        timestamp: data.timestamp,
        userId: data.userId,
      });
    });

    console.log('✅ Found', files.length, 'file(s)');
    return files.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('❌ Error fetching files:', error);
    throw error;
  }
}

// Delete file
export async function deleteFile(fileId: string, userId?: string): Promise<void> {
  console.log('🗑️ Deleting file:', fileId);
  
  if (!database) {
    console.error('❌ Firebase database not initialized');
    throw new Error('Firebase is not configured. Please set up your Firebase credentials.');
  }

  try {
    // If userId is not provided, we need to find it
    if (!userId) {
      console.log('🔍 Searching for file across all users...');
      const allUsersRef = ref(database!, 'files');
      const snapshot = await get(allUsersRef);
      
      let foundUserId: string | null = null;
      snapshot.forEach((userSnapshot) => {
        userSnapshot.forEach((fileSnapshot) => {
          if (fileSnapshot.key === fileId) {
            foundUserId = userSnapshot.key;
          }
        });
      });
      
      if (!foundUserId) {
        console.error('❌ File not found:', fileId);
        throw new Error('File not found');
      }
      userId = foundUserId;
      console.log('✅ Found file in user:', userId);
    }

    const fileRef = ref(database!, `files/${userId}/${fileId}`);
    await remove(fileRef);
    console.log('✅ File deleted successfully');
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    throw error;
  }
}

// Rename file
export async function renameFile(fileId: string, newName: string, userId?: string): Promise<void> {
  console.log('✏️ Renaming file:', fileId, 'to', newName);
  
  if (!database) {
    console.error('❌ Firebase database not initialized');
    throw new Error('Firebase is not configured. Please set up your Firebase credentials.');
  }

  try {
    // If userId is not provided, find it
    if (!userId) {
      console.log('🔍 Searching for file across all users...');
      const allUsersRef = ref(database!, 'files');
      const snapshot = await get(allUsersRef);
      
      let foundUserId: string | null = null;
      snapshot.forEach((userSnapshot) => {
        userSnapshot.forEach((fileSnapshot) => {
          if (fileSnapshot.key === fileId) {
            foundUserId = userSnapshot.key;
          }
        });
      });
      
      if (!foundUserId) {
        console.error('❌ File not found:', fileId);
        throw new Error('File not found');
      }
      userId = foundUserId;
      console.log('✅ Found file in user:', userId);
    }

    const fileRef = ref(database!, `files/${userId}/${fileId}`);
    await update(fileRef, { name: newName });
    console.log('✅ File renamed successfully');
  } catch (error) {
    console.error('❌ Error renaming file:', error);
    throw error;
  }
}

// Download file
export function downloadFile(fileData: string, fileName: string): void {
  console.log('⬇️ Downloading file:', fileName);
  
  try {
    const link = document.createElement('a');
    link.href = fileData;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    console.log('✅ Download initiated');
  } catch (error) {
    console.error('❌ Error downloading file:', error);
    throw error;
  }
}