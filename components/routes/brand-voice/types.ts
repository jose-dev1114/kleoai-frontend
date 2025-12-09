export interface BrandVoice {
    id: string;
    voiceName: string;
    purpose: string;
    audience: string;
    tone: string[];
    emotion: string[];
    character: string[];
    syntax: string[];
    language: string[];
    emoji: string;
    color: string;
    error?: string;
    showModal?: boolean;
}
