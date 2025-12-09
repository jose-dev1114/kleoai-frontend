import React, { useState } from "react";
import { Upload, X, Plus, Edit2, FileText, Link as LinkIcon } from "lucide-react";
import UploadButton from "@/components/upload-button/upload-button";

interface DocumentUpload {
  id: string;
  name: string;
  type: "pdf" | "doc" | "text" | "url";
  content: string; // base64 for files, text for textarea, url for links
  size?: number;
}

interface DocumentCard {
  id: string;
  title: string;
  uploads: DocumentUpload[];
  isCustom?: boolean;
}

interface DocumentSection {
  id: string;
  title: string;
  cards: DocumentCard[];
}

interface AddBrandDocsProps {
  onContinue: (data: DocumentSection[]) => void | Promise<void>;
  onBack: () => void;
  isUploading: boolean;
  setIsUploading: (value: boolean) => void;
}

const MAX_UPLOADS_PER_CARD = 5;
const MAX_CUSTOM_CARDS = 5;

const INITIAL_SECTIONS: DocumentSection[] = [
  {
    id: "core-brand",
    title: "Core Brand Identity",
    cards: [
      { id: "boilerplate", title: "Boilerplate", uploads: [] },
      { id: "brand-guideline", title: "Brand Guideline", uploads: [] },
    ],
  },
  {
    id: "messaging",
    title: "Messaging & Copy",
    cards: [
      { id: "mission", title: "Mission", uploads: [] },
      { id: "vision", title: "Vision", uploads: [] },
      { id: "faqs-messaging", title: "FAQs", uploads: [] },
    ],
  },
  {
    id: "marketing",
    title: "Marketing & PR Materials",
    cards: [
      { id: "press-kit", title: "Press Kit", uploads: [] },
      { id: "case-studies", title: "Case Studies", uploads: [] },
      { id: "product-brochures", title: "Product Brochures", uploads: [] },
    ],
  },
  {
    id: "support",
    title: "Support",
    cards: [
      { id: "knowledge-base", title: "Knowledge Base", uploads: [] },
      { id: "faqs-support", title: "FAQs", uploads: [] },
    ],
  },
];

export const AddBrandDocs: React.FC<AddBrandDocsProps> = ({ onContinue, onBack, isUploading, setIsUploading }) => {
  const [sections, setSections] = useState<DocumentSection[]>(INITIAL_SECTIONS);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editingCardTitle, setEditingCardTitle] = useState("");

  const handleContinue = async () => {
    setIsUploading(true);
    try {
      await onContinue(sections);
    } catch (error) {
      console.error("Error in handleContinue:", error);
      setIsUploading(false);
    }
  };

  const handleSkip = async () => {
    setIsUploading(true);
    try {
      await onContinue([]);
    } catch (error) {
      console.error("Error in handleSkip:", error);
      setIsUploading(false);
    }
  };

  const addCustomCard = (sectionId: string) => {
    setSections(sections.map(section => {
      if (section.id === sectionId) {
        const customCards = section.cards.filter(c => c.isCustom);
        if (customCards.length >= MAX_CUSTOM_CARDS) {
          alert(`Maximum ${MAX_CUSTOM_CARDS} custom cards allowed per section`);
          return section;
        }
        const newCard: DocumentCard = {
          id: `custom-${Date.now()}`,
          title: `Custom Card ${customCards.length + 1}`,
          uploads: [],
          isCustom: true,
        };
        return { ...section, cards: [...section.cards, newCard] };
      }
      return section;
    }));
  };

  const removeCustomCard = (sectionId: string, cardId: string) => {
    setSections(sections.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          cards: section.cards.filter(c => c.id !== cardId),
        };
      }
      return section;
    }));
  };

  const startEditingCard = (cardId: string, currentTitle: string) => {
    setEditingCardId(cardId);
    setEditingCardTitle(currentTitle);
  };

  const saveCardTitle = (sectionId: string, cardId: string) => {
    if (!editingCardTitle.trim()) {
      alert("Card title cannot be empty");
      return;
    }
    setSections(sections.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          cards: section.cards.map(card =>
            card.id === cardId ? { ...card, title: editingCardTitle } : card
          ),
        };
      }
      return section;
    }));
    setEditingCardId(null);
    setEditingCardTitle("");
  };

  const handleFileUpload = (sectionId: string, cardId: string, file: File) => {
    const card = sections
      .find(s => s.id === sectionId)
      ?.cards.find(c => c.id === cardId);

    if (card && card.uploads.length >= MAX_UPLOADS_PER_CARD) {
      alert(`Maximum ${MAX_UPLOADS_PER_CARD} uploads allowed per card`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const fileType = file.name.endsWith('.pdf') ? 'pdf' :
                       file.name.match(/\.(doc|docx)$/i) ? 'doc' : 'text';

      const newUpload: DocumentUpload = {
        id: `upload-${Date.now()}`,
        name: file.name,
        type: fileType,
        content,
        size: file.size,
      };

      setSections(sections.map(section => {
        if (section.id === sectionId) {
          return {
            ...section,
            cards: section.cards.map(card =>
              card.id === cardId
                ? { ...card, uploads: [...card.uploads, newUpload] }
                : card
            ),
          };
        }
        return section;
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleTextUpload = (sectionId: string, cardId: string, text: string, name: string) => {
    const card = sections
      .find(s => s.id === sectionId)
      ?.cards.find(c => c.id === cardId);

    if (card && card.uploads.length >= MAX_UPLOADS_PER_CARD) {
      alert(`Maximum ${MAX_UPLOADS_PER_CARD} uploads allowed per card`);
      return;
    }

    const newUpload: DocumentUpload = {
      id: `upload-${Date.now()}`,
      name: name || "Text Content",
      type: "text",
      content: text,
    };

    setSections(sections.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          cards: section.cards.map(card =>
            card.id === cardId
              ? { ...card, uploads: [...card.uploads, newUpload] }
              : card
          ),
        };
      }
      return section;
    }));
  };

  const handleUrlUpload = (sectionId: string, cardId: string, url: string | string[], name?: string | string[]) => {
    const card = sections
      .find(s => s.id === sectionId)
      ?.cards.find(c => c.id === cardId);

    // Handle both single URL and multiple URLs
    const urls = Array.isArray(url) ? url : [url];
    const names = Array.isArray(name) ? name : [name || url];

    if (card && card.uploads.length + urls.length > MAX_UPLOADS_PER_CARD) {
      alert(`Maximum ${MAX_UPLOADS_PER_CARD} uploads allowed per card`);
      return;
    }

    // Create all new uploads at once
    const newUploads: DocumentUpload[] = urls.map((urlItem, index) => {
      const uploadName = Array.isArray(names[index]) ? names[index][0] : names[index];
      return {
        id: `upload-${Date.now()}-${index}`,
        name: uploadName || urlItem,
        type: "url",
        content: urlItem,
      };
    });

    setSections(sections.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          cards: section.cards.map(card =>
            card.id === cardId
              ? { ...card, uploads: [...card.uploads, ...newUploads] }
              : card
          ),
        };
      }
      return section;
    }));
  };

  const removeUpload = (sectionId: string, cardId: string, uploadId: string) => {
    setSections(sections.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          cards: section.cards.map(card =>
            card.id === cardId
              ? { ...card, uploads: card.uploads.filter(u => u.id !== uploadId) }
              : card
          ),
        };
      }
      return section;
    }));
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-start p-6">
      <div className="w-full max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Add Brand Documents
          </h1>
          <p className="text-gray-600">
            Upload additional brand materials to help us understand your brand better (optional)
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-10">
          {sections.map((section) => (
            <div key={section.id} className="space-y-4">
              {/* Section Header */}
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  {section.title}
                </h2>
                <button
                  type="button"
                  onClick={() => addCustomCard(section.id)}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-[#F723F7] hover:bg-[#F723F7]/10 rounded-lg transition-colors"
                  disabled={section.cards.filter(c => c.isCustom).length >= MAX_CUSTOM_CARDS}
                >
                  <Plus className="w-4 h-4" />
                  Add Card
                </button>
              </div>

              {/* Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {section.cards.map((card) => (
                  <DocumentCardComponent
                    key={card.id}
                    sectionId={section.id}
                    card={card}
                    isEditing={editingCardId === card.id}
                    editingTitle={editingCardTitle}
                    onStartEdit={startEditingCard}
                    onSaveTitle={saveCardTitle}
                    onSetEditingTitle={setEditingCardTitle}
                    onRemoveCard={removeCustomCard}
                    onFileUpload={handleFileUpload}
                    onTextUpload={handleTextUpload}
                    onUrlUpload={handleUrlUpload}
                    onRemoveUpload={removeUpload}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons - Consistent styling */}
        <div className="flex items-center justify-between pt-8 mt-8 border-t border-gray-200">
          <button
            type="button"
            onClick={onBack}
            disabled={isUploading}
            className="px-6 py-3 text-gray-700 hover:text-gray-900 hover:bg-gray-100 font-medium rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Back
          </button>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleSkip}
              disabled={isUploading}
              className="px-6 py-3 text-gray-700 hover:text-gray-900 hover:bg-gray-100 font-medium rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? "Saving..." : "Skip for Now"}
            </button>
            <button
              type="button"
              onClick={handleContinue}
              disabled={isUploading}
              className="flex items-center gap-2 px-6 py-3 bg-[#F723F7] hover:bg-[#fd4afd] text-white font-semibold rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Uploading...
                </>
              ) : (
                "Continue"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Document Card Component
interface DocumentCardComponentProps {
  sectionId: string;
  card: DocumentCard;
  isEditing: boolean;
  editingTitle: string;
  onStartEdit: (cardId: string, title: string) => void;
  onSaveTitle: (sectionId: string, cardId: string) => void;
  onSetEditingTitle: (title: string) => void;
  onRemoveCard: (sectionId: string, cardId: string) => void;
  onFileUpload: (sectionId: string, cardId: string, file: File) => void;
  onTextUpload: (sectionId: string, cardId: string, text: string, name: string) => void;
  onUrlUpload: (sectionId: string, cardId: string, url: string | string[], name?: string | string[]) => void;
  onRemoveUpload: (sectionId: string, cardId: string, uploadId: string) => void;
}

const DocumentCardComponent: React.FC<DocumentCardComponentProps> = ({
  sectionId,
  card,
  isEditing,
  editingTitle,
  onStartEdit,
  onSaveTitle,
  onSetEditingTitle,
  onRemoveCard,
  onFileUpload,
  onTextUpload,
  onUrlUpload,
  onRemoveUpload,
}) => {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadType, setUploadType] = useState<"file" | "text" | "url">("file");
  const [textContent, setTextContent] = useState("");
  const [textName, setTextName] = useState("");
  const [urlInputs, setUrlInputs] = useState<Array<{ url: string; name: string }>>([
    { url: "", name: "" }
  ]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isFileLoading, setIsFileLoading] = useState(false);

  const handleUploadSubmit = () => {
    if (uploadType === "text") {
      if (!textContent.trim()) {
        alert("Please enter some text content");
        return;
      }
      onTextUpload(sectionId, card.id, textContent, textName || "Text Content");
      setTextContent("");
      setTextName("");
      setShowUploadModal(false);
    } else if (uploadType === "url") {
      // Filter out empty URLs
      const validUrls = urlInputs.filter(input => input.url.trim());

      if (validUrls.length === 0) {
        alert("Please enter at least one URL");
        return;
      }

      // Check if adding these URLs would exceed the limit
      const remainingSlots = MAX_UPLOADS_PER_CARD - card.uploads.length;
      if (validUrls.length > remainingSlots) {
        alert(`You can only add ${remainingSlots} more upload(s) to this card`);
        return;
      }

      // Add all valid URLs at once
      const urls = validUrls.map(input => input.url);
      const names = validUrls.map(input => input.name || input.url);
      onUrlUpload(sectionId, card.id, urls, names);

      // Reset URL inputs
      setUrlInputs([{ url: "", name: "" }]);
      setShowUploadModal(false);
    }
  };

  const addUrlInput = () => {
    const remainingSlots = MAX_UPLOADS_PER_CARD - card.uploads.length;
    if (urlInputs.length >= remainingSlots) {
      alert(`You can only add ${remainingSlots} more upload(s) to this card`);
      return;
    }
    setUrlInputs([...urlInputs, { url: "", name: "" }]);
  };

  const removeUrlInput = (index: number) => {
    if (urlInputs.length === 1) return; // Keep at least one input
    setUrlInputs(urlInputs.filter((_, i) => i !== index));
  };

  const updateUrlInput = (index: number, field: "url" | "name", value: string) => {
    const newInputs = [...urlInputs];
    newInputs[index][field] = value;
    setUrlInputs(newInputs);
  };

  const getFileIcon = () => {
    return <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  return (
    <>
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:border-[#F723F7]/30 transition-all flex flex-col h-full">
        {/* Card Header */}
        <div className="flex items-center justify-between mb-3">
          {isEditing ? (
            <input
              type="text"
              value={editingTitle}
              onChange={(e) => onSetEditingTitle(e.target.value)}
              onBlur={() => onSaveTitle(sectionId, card.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onSaveTitle(sectionId, card.id);
                if (e.key === "Escape") onSetEditingTitle(card.title);
              }}
              className="flex-1 px-2 py-1 text-sm font-semibold text-gray-900 border border-[#F723F7] rounded focus:outline-none"
              autoFocus
            />
          ) : (
            <h3 className="text-sm font-semibold text-gray-900">{card.title}</h3>
          )}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onStartEdit(card.id, card.title)}
              className="p-1 text-gray-400 hover:text-[#F723F7] transition-colors"
              title="Rename card"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            {card.isCustom && (
              <button
                type="button"
                onClick={() => onRemoveCard(sectionId, card.id)}
                className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                title="Remove card"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Uploads List */}
        <div className="space-y-2 mb-3 flex-1">
          {card.uploads.length === 0 && (
            <div className="min-h-[100px] flex items-center justify-center text-gray-400 text-xs">
              No content added yet
            </div>
          )}
          {card.uploads.map((upload) => (
            <div
              key={upload.id}
              className="flex items-center justify-between bg-white rounded-lg p-2 border border-gray-200 group hover:border-[#F723F7]/30 transition-all"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {upload.type === "url" ? (
                  <LinkIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                ) : (
                  getFileIcon()
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-900 truncate">
                    {upload.name}
                  </p>
                  {upload.size && (
                    <p className="text-[10px] text-gray-500">
                      {formatFileSize(upload.size)}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRemoveUpload(sectionId, card.id, upload.id)}
                className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Upload Button - Pushed to bottom */}
        {card.uploads.length < MAX_UPLOADS_PER_CARD && (
          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:border-[#F723F7] hover:text-[#F723F7] transition-all flex items-center justify-center gap-2 mt-auto"
          >
            <Upload className="w-4 h-4" />
            Add Content ({card.uploads.length}/{MAX_UPLOADS_PER_CARD})
          </button>
        )}
      </div>

      {/* Upload Modal - Styled like brand-voice customtabs */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-lg w-full max-w-[504px] max-h-[90vh] overflow-hidden">
            {/* Header with tabs - gray background like customtabs */}
            <div className="bg-gray-100 px-4 sm:px-6 pt-4 sm:pt-6 pb-0 rounded-t-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">Add Content</h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowUploadModal(false);
                    setTextContent("");
                    setTextName("");
                    setUrlInputs([{ url: "", name: "" }]);
                    setSelectedFile(null);
                  }}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tab buttons - styled like customtabs */}
              <div className="flex justify-center gap-0">
                <button
                  type="button"
                  onClick={() => {
                    setUploadType("file");
                    setTextContent("");
                    setTextName("");
                    setUrlInputs([{ url: "", name: "" }]);
                  }}
                  className={`flex items-center justify-center gap-1 sm:gap-1.5 px-3 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm transition-all whitespace-nowrap ${
                    uploadType === "file"
                      ? "bg-white rounded-md font-semibold text-gray-800"
                      : "text-gray-500 font-normal hover:text-gray-700"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  File
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUploadType("text");
                    setSelectedFile(null);
                    setUrlInputs([{ url: "", name: "" }]);
                  }}
                  className={`flex items-center justify-center gap-1 sm:gap-1.5 px-3 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm transition-all whitespace-nowrap ${
                    uploadType === "text"
                      ? "bg-white rounded-md font-semibold text-gray-800"
                      : "text-gray-500 font-normal hover:text-gray-700"
                  }`}
                >
                  <Edit2 className="w-4 h-4" />
                  Text
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUploadType("url");
                    setSelectedFile(null);
                    setTextContent("");
                    setTextName("");
                  }}
                  className={`flex items-center justify-center gap-1 sm:gap-1.5 px-3 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm transition-all whitespace-nowrap ${
                    uploadType === "url"
                      ? "bg-white rounded-md font-semibold text-gray-800"
                      : "text-gray-500 font-normal hover:text-gray-700"
                  }`}
                >
                  <LinkIcon className="w-4 h-4" />
                  URL
                </button>
              </div>
            </div>

            {/* Content area - white background */}
            <div className="p-4 sm:p-6">
              {uploadType === "file" && (
                <div>
                  <UploadButton
                    onClose={() => setSelectedFile(null)}
                    onFileSelected={(file) => {
                      setIsFileLoading(true);
                      setTimeout(() => {
                        setIsFileLoading(false);
                      }, 500);
                      if (file instanceof File) {
                        const validExtensions = [".pdf", ".doc", ".docx", ".txt"];
                        const fileExtension = file.name.split(".").pop()?.toLowerCase();
                        if (!fileExtension || !validExtensions.includes(`.${fileExtension}`)) {
                          return;
                        }
                        if (file.size > 10000000) {
                          return;
                        }
                        setSelectedFile(file);
                      }
                    }}
                    isLoading={isFileLoading}
                    file={selectedFile}
                    accept=".pdf,.doc,.docx,.txt"
                  >
                    Upload from device
                  </UploadButton>
                  <div className="flex justify-between mt-2 text-xs text-gray-400">
                    <span>Max file size: 10 MB</span>
                    <span>PDF / DOC / DOCX / TXT</span>
                  </div>
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={() => {
                        onFileUpload(sectionId, card.id, selectedFile);
                        setShowUploadModal(false);
                        setSelectedFile(null);
                      }}
                      className="w-full mt-4 py-2.5 bg-[#F723F7] hover:bg-[#dc1dd8] text-white font-semibold rounded-md transition-all"
                    >
                      Add File
                    </button>
                  )}
                </div>
              )}

              {uploadType === "text" && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Content Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={textName}
                      onChange={(e) => setTextName(e.target.value)}
                      placeholder="e.g., Company Overview"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-md focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all text-gray-900 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Text Content
                    </label>
                    <textarea
                      value={textContent}
                      onChange={(e) => setTextContent(e.target.value)}
                      placeholder="Paste or type your content here..."
                      rows={8}
                      className="w-full px-4 py-3 border border-gray-200 rounded-md focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all resize-none text-gray-900 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleUploadSubmit}
                    disabled={!textContent.trim()}
                    className="w-full py-2.5 bg-[#F723F7] hover:bg-[#dc1dd8] text-white font-semibold rounded-md transition-all disabled:bg-gray-100 disabled:text-gray-300"
                  >
                    Add Text Content
                  </button>
                </div>
              )}

              {uploadType === "url" && (
                <div className="space-y-4">
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                    {urlInputs.map((input, index) => (
                      <div key={index} className="space-y-2 p-3 bg-gray-50 rounded-md border border-gray-200">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-gray-600">
                            URL {index + 1}
                          </span>
                          {urlInputs.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeUrlInput(index)}
                              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                              title="Remove this URL"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            URL
                          </label>
                          <input
                            type="url"
                            value={input.url}
                            onChange={(e) => updateUrlInput(index, "url", e.target.value)}
                            placeholder="https://example.com/document"
                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-md focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all text-gray-900"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Display Name (Optional)
                          </label>
                          <input
                            type="text"
                            value={input.name}
                            onChange={(e) => updateUrlInput(index, "name", e.target.value)}
                            placeholder="e.g., Brand Guidelines PDF"
                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-md focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all text-gray-900"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Another URL Button */}
                  {urlInputs.length < (MAX_UPLOADS_PER_CARD - card.uploads.length) && (
                    <button
                      type="button"
                      onClick={addUrlInput}
                      className="w-full py-2 border-2 border-dashed border-gray-300 rounded-md text-sm text-gray-600 hover:border-[#F723F7] hover:text-[#F723F7] transition-all flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Another URL
                    </button>
                  )}

                  {/* Submit Button */}
                  <button
                    type="button"
                    onClick={handleUploadSubmit}
                    disabled={!urlInputs.some(input => input.url.trim())}
                    className="w-full py-2.5 bg-[#F723F7] hover:bg-[#dc1dd8] text-white font-semibold rounded-md transition-all disabled:bg-gray-100 disabled:text-gray-300"
                  >
                    Add {urlInputs.filter(input => input.url.trim()).length > 1 ? 'URLs' : 'URL'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

