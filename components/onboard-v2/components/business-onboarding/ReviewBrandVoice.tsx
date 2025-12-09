import React, { useState } from "react";
import { X, Plus } from "lucide-react";
import ChevronRightIcon from "@/icons/chevron-right.svg";

interface BrandVoiceData {
  purpose: string;
  audience: string;
  tone: string[];
  emotions: string[];
  character: string[];
  syntax: string[];
  language: string;
  competitors: string[];
}

interface ReviewBrandVoiceProps {
  analysisData: any;
  onContinue: (brandVoiceData: BrandVoiceData) => void;
  onBack: () => void;
}

export const ReviewBrandVoice: React.FC<ReviewBrandVoiceProps> = ({
  analysisData,
  onContinue,
  onBack,
}) => {
  // Helper function to convert string to array or return array as-is
  const toArray = (value: any): string[] => {
    if (Array.isArray(value)) return value;
    if (typeof value === 'string' && value.trim()) {
      // Split by common separators and clean up
      return value.split(/[,;]/).map(s => s.trim()).filter(s => s);
    }
    return [];
  };

  // Initialize state from analysis data
  const [purpose, setPurpose] = useState<string>(
    analysisData?.brand_voice?.purpose || ""
  );
  const [audience, setAudience] = useState<string>(
    analysisData?.brand_voice?.audience || ""
  );
  const [tone, setTone] = useState<string[]>(
    toArray(analysisData?.brand_voice?.tone)
  );
  const [emotions, setEmotions] = useState<string[]>(() => {
    const existing = toArray(analysisData?.brand_voice?.emotion || analysisData?.brand_voice?.emotions);
    return existing.length > 0 ? existing : ["Trust", "Excitement"];
  });
  const [character, setCharacter] = useState<string[]>(
    toArray(analysisData?.brand_voice?.character)
  );
  const [syntax, setSyntax] = useState<string[]>(() => {
    const existing = toArray(analysisData?.brand_voice?.syntax);
    return existing.length > 0 ? existing : ["Clear", "Concise"];
  });
  const [language, setLanguage] = useState<string>(() => {
    const existing = analysisData?.brand_voice?.language;
    if (Array.isArray(existing) && existing.length > 0) return existing[0];
    if (typeof existing === 'string' && existing.trim()) return existing;
    return analysisData?.language || "English";
  });
  const [competitors, setCompetitors] = useState<string[]>(
    toArray(analysisData?.brand_voice?.competitors)
  );

  // New item input states
  const [newTone, setNewTone] = useState("");
  const [newEmotion, setNewEmotion] = useState("");
  const [newCharacter, setNewCharacter] = useState("");
  const [newSyntax, setNewSyntax] = useState("");
  const [newCompetitor, setNewCompetitor] = useState("");

  const handleContinue = () => {
    onContinue({
      purpose,
      audience,
      tone,
      emotions,
      character,
      syntax,
      language,
      competitors,
    });
  };

  const removeItem = (array: string[], setArray: (arr: string[]) => void, index: number) => {
    setArray(array.filter((_, i) => i !== index));
  };

  const addItem = (
    array: string[],
    setArray: (arr: string[]) => void,
    value: string,
    setValue: (val: string) => void
  ) => {
    if (value.trim()) {
      setArray([...array, value.trim()]);
      setValue("");
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-start p-6">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Review your Brand Voice
          </h1>
          <p className="text-gray-600">
            We used your website to understand how you talk to your customers.
          </p>
        </div>

        {/* Form Content */}
        <div className="space-y-8">
          {/* Purpose */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-2">
              Purpose
            </label>
            <p className="text-sm text-gray-600 mb-3">
              What your brand stands for and why people should care.
            </p>
            <textarea
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all resize-none text-gray-900"
              placeholder="Enter your brand purpose..."
            />
          </div>

          {/* Audience */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-2">
              Audience
            </label>
            <p className="text-sm text-gray-600 mb-3">
              Who you're talking to in your marketing.
            </p>
            <textarea
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all resize-none text-gray-900"
              placeholder="Describe your target audience..."
            />
          </div>

          {/* Tone */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-2">
              Tone
            </label>
            <p className="text-sm text-gray-600 mb-3">
              How your brand sounds in every conversation.
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {tone.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm"
                >
                  <span>{item}</span>
                  <button
                    onClick={() => removeItem(tone, setTone, index)}
                    className="text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTone}
                onChange={(e) => setNewTone(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem(tone, setTone, newTone, setNewTone);
                  }
                }}
                placeholder="Add a tone descriptor..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all text-gray-900"
              />
              <button
                onClick={() => addItem(tone, setTone, newTone, setNewTone)}
                className="px-4 py-2 text-[#F723F7] hover:bg-[#F723F7]/10 rounded-lg transition-colors flex items-center gap-1 font-medium"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>

          {/* Emotions */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-2">
              Emotions
            </label>
            <p className="text-sm text-gray-600 mb-3">
              The feelings your marketing should create.
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {emotions.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm"
                >
                  <span>{item}</span>
                  <button
                    onClick={() => removeItem(emotions, setEmotions, index)}
                    className="text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newEmotion}
                onChange={(e) => setNewEmotion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem(emotions, setEmotions, newEmotion, setNewEmotion);
                  }
                }}
                placeholder="Add an emotion..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all text-gray-900"
              />
              <button
                onClick={() => addItem(emotions, setEmotions, newEmotion, setNewEmotion)}
                className="px-4 py-2 text-[#F723F7] hover:bg-[#F723F7]/10 rounded-lg transition-colors flex items-center gap-1 font-medium"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>

          {/* Character */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-2">
              Character
            </label>
            <p className="text-sm text-gray-600 mb-3">
              The role your brand plays in customers' lives.
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {character.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm"
                >
                  <span>{item}</span>
                  <button
                    onClick={() => removeItem(character, setCharacter, index)}
                    className="text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCharacter}
                onChange={(e) => setNewCharacter(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem(character, setCharacter, newCharacter, setNewCharacter);
                  }
                }}
                placeholder="Add a character trait..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all text-gray-900"
              />
              <button
                onClick={() => addItem(character, setCharacter, newCharacter, setNewCharacter)}
                className="px-4 py-2 text-[#F723F7] hover:bg-[#F723F7]/10 rounded-lg transition-colors flex items-center gap-1 font-medium"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>

          {/* Syntax */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-2">
              Syntax
            </label>
            <p className="text-sm text-gray-600 mb-3">
              Your writing style and personality quirks.
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {syntax.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm"
                >
                  <span>{item}</span>
                  <button
                    onClick={() => removeItem(syntax, setSyntax, index)}
                    className="text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSyntax}
                onChange={(e) => setNewSyntax(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem(syntax, setSyntax, newSyntax, setNewSyntax);
                  }
                }}
                placeholder="Add a syntax style..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all text-gray-900"
              />
              <button
                onClick={() => addItem(syntax, setSyntax, newSyntax, setNewSyntax)}
                className="px-4 py-2 text-[#F723F7] hover:bg-[#F723F7]/10 rounded-lg transition-colors flex items-center gap-1 font-medium"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>

          {/* Language */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-2">
              Language
            </label>
            <p className="text-sm text-gray-600 mb-3">
              Select the primary language your brand communicates in.
            </p>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all text-gray-900 bg-white appearance-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.75rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
              }}
            >
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="German">German</option>
              <option value="Portuguese">Portuguese</option>
              <option value="Italian">Italian</option>
              <option value="Dutch">Dutch</option>
              <option value="Russian">Russian</option>
              <option value="Chinese">Chinese</option>
              <option value="Japanese">Japanese</option>
              <option value="Korean">Korean</option>
              <option value="Arabic">Arabic</option>
              <option value="Hindi">Hindi</option>
              <option value="Turkish">Turkish</option>
              <option value="Polish">Polish</option>
              <option value="Swedish">Swedish</option>
              <option value="Norwegian">Norwegian</option>
              <option value="Danish">Danish</option>
              <option value="Finnish">Finnish</option>
              <option value="Greek">Greek</option>
            </select>
          </div>

          {/* Competitors */}
          <div>
            <label className="block text-lg font-semibold text-gray-900 mb-2">
              Competitors
            </label>
            <p className="text-sm text-gray-600 mb-3">
              List your competitors so your brand voice avoids sounding like them. This helps differentiate your messaging.
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {competitors.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-2 bg-orange-50 text-orange-700 border border-orange-200 rounded-lg text-sm"
                >
                  <span>{item}</span>
                  <button
                    onClick={() => removeItem(competitors, setCompetitors, index)}
                    className="text-gray-500 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCompetitor}
                onChange={(e) => setNewCompetitor(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addItem(competitors, setCompetitors, newCompetitor, setNewCompetitor);
                  }
                }}
                placeholder="Add a competitor brand name..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:border-[#F723F7] focus:ring-2 focus:ring-[#F723F7]/20 outline-none transition-all text-gray-900"
              />
              <button
                onClick={() => addItem(competitors, setCompetitors, newCompetitor, setNewCompetitor)}
                className="px-4 py-2 text-[#F723F7] hover:bg-[#F723F7]/10 rounded-lg transition-colors flex items-center gap-1 font-medium"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons - Consistent styling */}
        <div className="flex items-center justify-between pt-8 mt-8 border-t border-gray-200">
          <button
            onClick={onBack}
            className="px-6 py-3 text-gray-700 hover:text-gray-900 hover:bg-gray-100 font-medium rounded-xl transition-all duration-200"
          >
            Back
          </button>
          <button
            onClick={handleContinue}
            className="flex items-center gap-2 px-6 py-3 bg-[#F723F7] hover:bg-[#fd4afd] text-white font-semibold rounded-xl transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

