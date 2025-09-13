import { useQuery } from "@tanstack/react-query";
import { ChatSession, Document } from "@shared/schema";
import { FileText, CheckCircle, File } from "lucide-react";

export function CurrentDocument() {
  const { data: session } = useQuery<ChatSession>({
    queryKey: ['/api/session'],
  });

  const { data: documents = [] } = useQuery<Document[]>({
    queryKey: ['/api/documents'],
  });

  const activeDocument = documents.find((doc) => doc.id === session?.activeDocumentId);

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case 'pdf':
        return <File className="text-red-600" size={20} />;
      case 'docx':
        return <File className="text-blue-600" size={20} />;
      case 'image':
        return <File className="text-green-600" size={20} />;
      default:
        return <File className="text-gray-600" size={20} />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatUploadTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  if (!activeDocument) {
    return (
      <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center">
          <FileText className="mr-2 text-primary" size={20} />
          Current Document
        </h2>
        
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
            <FileText className="text-muted-foreground" size={24} />
          </div>
          <p className="text-sm text-muted-foreground">No document selected</p>
          <p className="text-xs text-muted-foreground mt-1">Upload or select a document to start asking questions</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border p-6 shadow-sm" data-testid="current-document">
      <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center">
        <FileText className="mr-2 text-primary" size={20} />
        Current Document
      </h2>
      
      <div className="space-y-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
            {getFileIcon(activeDocument.fileType)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate" data-testid="document-name">
              {activeDocument.originalName}
            </p>
            <p className="text-xs text-muted-foreground" data-testid="document-info">
              {formatFileSize(activeDocument.size)} • Uploaded {formatUploadTime(activeDocument.uploadedAt)}
            </p>
          </div>
        </div>
        
        <div className="text-xs text-muted-foreground bg-muted p-2 rounded flex items-center" data-testid="document-status">
          <CheckCircle className="text-green-600 mr-1" size={12} />
          Document processed and ready for questions
        </div>
      </div>
    </div>
  );
}
