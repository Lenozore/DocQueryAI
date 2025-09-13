import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Document } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { History, Info } from "lucide-react";

export function RecentFiles() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: documents = [], isLoading } = useQuery<Document[]>({
    queryKey: ['/api/documents'],
  });

  const activateDocumentMutation = useMutation({
    mutationFn: async (documentId: string) => {
      return apiRequest('POST', `/api/documents/${documentId}/activate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/session'] });
      toast({
        title: "Document Selected",
        description: "Document is now active for questions.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to select document.",
        variant: "destructive",
      });
    },
  });

  const handleDocumentSelect = (documentId: string) => {
    if (documentId && documentId !== "placeholder") {
      activateDocumentMutation.mutate(documentId);
    }
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case 'pdf':
        return '📄';
      case 'docx':
        return '📄';
      case 'image':
        return '🖼️';
      default:
        return '📄';
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center">
        <History className="mr-2 text-primary" size={20} />
        Recent Files
      </h2>
      
      <div className="relative">
        <Select onValueChange={handleDocumentSelect} disabled={isLoading} data-testid="select-recent-files">
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select a document..." />
          </SelectTrigger>
          <SelectContent>
            {documents.length === 0 ? (
              <SelectItem value="no-files" disabled>No documents uploaded yet</SelectItem>
            ) : (
              documents.map((doc) => (
                <SelectItem key={doc.id} value={doc.id} data-testid={`document-option-${doc.id}`}>
                  {getFileIcon(doc.fileType)} {doc.originalName}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>
      
      <div className="mt-3 text-xs text-muted-foreground flex items-center">
        <Info className="mr-1" size={12} />
        Showing last 10 uploaded documents
      </div>
    </div>
  );
}
