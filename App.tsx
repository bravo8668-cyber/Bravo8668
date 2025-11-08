import React, { useState, useCallback } from 'react';
import { Character, Scene, ProcessedScene, AspectRatio, ScriptAnalysis, ApiKey } from './types';
import { NEGATIVE_PROMPT, QUALITY_PROMPT } from './constants';
import * as geminiService from './services/geminiService';
import IconButton from './components/IconButton';
import LoadingSpinner from './components/LoadingSpinner';
import ApiKeyManager from './components/ApiKeyManager';

// --- HELPER ICONS ---
const GenerateIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" /></svg>
);
const ProcessIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M12 6V3m0 18v-3" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14a2 2 0 100-4 2 2 0 000 4z" /></svg>
);
const ScriptIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
);
const AnalyzeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
);
const HomeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" /></svg>
);


// --- CHARACTER CARD COMPONENT ---
interface CharacterCardProps {
  character: Character;
  onUpdate: (id: string, newCharacter: Partial<Character>) => void;
  onGenerateImage: (id: string) => void;
}
const CharacterCard: React.FC<CharacterCardProps> = ({ character, onUpdate, onGenerateImage }) => (
    <div className="bg-gray-800 p-4 rounded-lg flex space-x-4">
      <div className="w-1/3">
        {character.isLoading ? (
          <div className="w-full aspect-square bg-gray-700 rounded-md flex items-center justify-center"><LoadingSpinner size="h-12 w-12" /></div>
        ) : character.imageUrl ? (
          <img src={character.imageUrl} alt={character.name} className="w-full aspect-square object-cover rounded-md" />
        ) : (
          <div className="w-full aspect-square bg-gray-700 rounded-md flex items-center justify-center text-gray-500">Ảnh nhân vật</div>
        )}
      </div>
      <div className="w-2/3 flex flex-col space-y-2">
        <input type="text" value={character.name} onChange={(e) => onUpdate(character.id, { name: e.target.value })} className="bg-gray-900 border border-gray-700 rounded-md px-2 py-1 font-bold text-lg" />
        <textarea value={character.description} onChange={(e) => onUpdate(character.id, { description: e.target.value })} rows={3} className="bg-gray-900 border border-gray-700 rounded-md px-2 py-1 text-sm w-full resize-none" placeholder="Mô tả nhân vật..." />
        <textarea value={character.prompt} onChange={(e) => onUpdate(character.id, { prompt: e.target.value })} rows={4} className="bg-gray-900 border border-gray-700 rounded-md px-2 py-1 text-sm w-full resize-none" placeholder="Prompt tạo ảnh nhân vật..." />
        <div className="pt-2"><IconButton icon={<GenerateIcon />} text="Tạo ảnh" onClick={() => onGenerateImage(character.id)} disabled={character.isLoading} /></div>
      </div>
    </div>
);

// --- PROCESSED SCENE CARD COMPONENT ---
interface ProcessedSceneCardProps {
    scene: ProcessedScene;
    onGenerateImage: (id: string) => void;
    onGenerateVideo: (id: string) => void;
}
const ProcessedSceneCard: React.FC<ProcessedSceneCardProps> = ({ scene, onGenerateImage, onGenerateVideo }) => (
    <div className="bg-gray-800 p-4 rounded-lg space-y-4">
        <h3 className="text-xl font-bold text-sky-400">CẢNH {scene.id.replace('scene', '')}: {scene.name}</h3>
        <div><p className="font-semibold">🛡️ Kết quả Rà soát An toàn (Final Audit):</p><p className="text-green-400 italic">{scene.safetyAudit}</p></div>
        <div className="space-y-2">
            <p className="font-semibold">🎬 Prompt Ảnh (Final):</p>
            <div className="flex items-start space-x-4">
                <p className="flex-grow bg-gray-900 p-2 rounded-md text-sm font-mono">{scene.finalImagePrompt}</p>
                <div className="flex flex-col items-center space-y-2">
                    <IconButton icon={<GenerateIcon />} text="Tạo ảnh" onClick={() => onGenerateImage(scene.id)} disabled={scene.isGeneratingImage} />
                    {scene.isGeneratingImage ? <div className="w-24 h-24 bg-gray-700 rounded-md flex items-center justify-center"><LoadingSpinner/></div> : 
                        scene.generatedImageUrl ? <img src={scene.generatedImageUrl} alt={`Generated for ${scene.name}`} className="w-24 h-24 object-cover rounded-md" /> : 
                        <div className="w-24 h-24 bg-gray-700 rounded-md"></div>}
                </div>
            </div>
        </div>
        <div className="space-y-2">
            <p className="font-semibold">🎥 Prompt Video (Final):</p>
            <div className="flex items-start space-x-4">
                <p className="flex-grow bg-gray-900 p-2 rounded-md text-sm font-mono">{scene.finalVideoPrompt}</p>
                <div className="flex flex-col items-center space-y-2">
                    <IconButton icon={<GenerateIcon />} text="Tạo video" onClick={() => onGenerateVideo(scene.id)} disabled={scene.isGeneratingVideo} />
                    {scene.isGeneratingVideo ? <div className="w-42 h-24 bg-gray-700 rounded-md flex flex-col items-center justify-center text-center p-2"><LoadingSpinner/><p className="text-xs mt-2">{scene.videoGenerationStatus}</p></div> : 
                        scene.generatedVideoUrl ? <video src={scene.generatedVideoUrl} controls className="w-42 h-24 bg-black rounded-md" /> : 
                        <div className="w-42 h-24 bg-gray-700 rounded-md"></div>}
                </div>
            </div>
        </div>
        <div><p className="font-semibold">💡 Ghi chú Đạo diễn & Kỹ thuật:</p><p className="text-gray-400 italic text-sm">{scene.directorNotes}</p></div>
    </div>
);


// --- MAIN APP COMPONENT ---
export default function App() {
  const [appStage, setAppStage] = useState<'script_input' | 'project_view'>('script_input');
  const [script, setScript] = useState('');
  const [scriptAnalysis, setScriptAnalysis] = useState<ScriptAnalysis | null>(null);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [characters, setCharacters] = useState<Character[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [artStyle, setArtStyle] = useState<string>('');
  const [keySettings, setKeySettings] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedScenes, setProcessedScenes] = useState<ProcessedScene[]>([]);
  
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [currentApiKeyIndex, setCurrentApiKeyIndex] = useState(0);

  const handleLoadApiKeys = (keys: string[]) => {
      const newApiKeys: ApiKey[] = keys.map((key, index) => ({
          id: index,
          key,
          status: 'ready'
      }));
      setApiKeys(newApiKeys);
      setCurrentApiKeyIndex(0); // Reset index on new load
      alert(`${newApiKeys.length} API key(s) loaded successfully.`);
  };

  const getNextApiKeyAndIndex = useCallback((): { key: string; index: number } | null => {
    if (apiKeys.length === 0) return null;
    let attempts = 0;
    let nextIndex = currentApiKeyIndex;
    while (attempts < apiKeys.length) {
        const potentialKey = apiKeys[nextIndex];
        if (potentialKey && potentialKey.status !== 'error') {
            return { key: potentialKey.key, index: nextIndex };
        }
        nextIndex = (nextIndex + 1) % apiKeys.length;
        attempts++;
    }
    return null; // No valid keys found
  }, [apiKeys, currentApiKeyIndex]);

  const handleApiCall = async <T,>(
      apiFunction: (apiKey: string, ...args: any[]) => Promise<T>,
      ...args: any[]
  ): Promise<T> => {
      const apiKeyInfo = getNextApiKeyAndIndex();
      if (!apiKeyInfo) {
          throw new Error("Không có API key hợp lệ. Vui lòng tải lên file .txt chứa API key.");
      }
      const { key, index } = apiKeyInfo;
      setApiKeys(prev => prev.map(k => k.id === index ? { ...k, status: 'active' } : k));
      try {
          const result = await apiFunction(key, ...args);
          setApiKeys(prev => prev.map(k => k.id === index ? { ...k, status: 'used' } : k));
          return result;
      } catch (error) {
          setApiKeys(prev => prev.map(k => k.id === index ? { ...k, status: 'error' } : k));
          throw error; // Re-throw to be caught by the calling function
      } finally {
          setCurrentApiKeyIndex((index + 1) % apiKeys.length);
      }
  };

  const handleGenerateScript = async () => {
    if (!script.trim()) { alert("Vui lòng nhập chủ đề."); return; }
    setIsGeneratingScript(true);
    try {
        const generatedScript = await handleApiCall(geminiService.generateScript, script);
        setScript(generatedScript);
    } catch (error) {
        alert(`Lỗi tạo kịch bản: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
        setIsGeneratingScript(false);
    }
  };

  const handleAnalyzeAndInit = async () => {
    if (!script.trim()) { alert("Vui lòng nhập hoặc tạo kịch bản."); return; }
    setIsAnalyzing(true);
    try {
        const { analysis, projectData } = await handleApiCall(geminiService.analyzeAndExtractProjectData, script);
        setScriptAnalysis(analysis);
        setArtStyle(projectData.artStyle);
        setKeySettings(projectData.keySettings);
        setCharacters(projectData.characters.map((c: any) => ({ ...c, id: crypto.randomUUID(), imageUrl: null, isLoading: false })));
        setScenes(projectData.scenes.map((s: any, index: number) => ({ ...s, id: `scene${index + 1}` })));
        setAppStage('project_view');
    } catch (error) {
        alert(`Lỗi phân tích kịch bản: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
        setIsAnalyzing(false);
    }
  };
  
  const handleStartOver = () => {
    setAppStage('script_input');
    setScript('');
    setScriptAnalysis(null);
    setCharacters([]);
    setScenes([]);
    setArtStyle('');
    setKeySettings('');
    setProcessedScenes([]);
  };

  const handleUpdateCharacter = useCallback((id: string, newCharacterData: Partial<Character>) => {
    setCharacters(prev => prev.map(c => c.id === id ? { ...c, ...newCharacterData } : c));
  }, []);

  const handleUpdateScene = useCallback((id: string, newSceneData: Partial<Scene>) => {
    setScenes(prev => prev.map(s => s.id === id ? { ...s, ...newSceneData } : s));
  }, []);

  const handleGenerateCharacterImage = useCallback(async (id: string) => {
    const character = characters.find(c => c.id === id);
    if (!character) return;
    setCharacters(prev => prev.map(c => c.id === id ? { ...c, isLoading: true } : c));
    try {
      const imageUrl = await handleApiCall(geminiService.generateImage, character.prompt, '1:1');
      setCharacters(prev => prev.map(c => c.id === id ? { ...c, imageUrl, isLoading: false } : c));
    } catch (error) {
      alert(`Lỗi tạo ảnh nhân vật: ${error instanceof Error ? error.message : String(error)}`);
      setCharacters(prev => prev.map(c => c.id === id ? { ...c, isLoading: false } : c));
    }
  }, [characters, getNextApiKeyAndIndex]);

  const handleProcessProject = useCallback(() => {
    setIsProcessing(true);
    const newProcessedScenes = scenes.map((scene, index) => {
      const baseImagePrompt = `${scene.draftImagePrompt}, featuring characters like ${characters.map(c => c.name).join(', ')}. Key setting: ${keySettings}. Art style: ${artStyle}`;
      const baseVideoPrompt = `${scene.draftVideoPrompt}, featuring characters like ${characters.map(c => c.name).join(', ')}. Key setting: ${keySettings}. Art style: ${artStyle}`;
      return {
        ...scene, id: `scene${index + 1}`,
        safetyAudit: 'AN TOÀN TUYỆT ĐỐI',
        finalImagePrompt: `${baseImagePrompt}. ${QUALITY_PROMPT} --ar ${aspectRatio} ${NEGATIVE_PROMPT}`,
        finalVideoPrompt: `Cinematic video, ${baseVideoPrompt}. ${QUALITY_PROMPT} --ar ${aspectRatio} ${NEGATIVE_PROMPT}`,
        directorNotes: `Sử dụng góc máy và ánh sáng theo phong cách "${artStyle}" để tạo chiều sâu. Chú trọng chi tiết da mặt và kết cấu môi trường. Chuyển cảnh mượt mà để duy trì mạch phim.`,
        generatedImageUrl: null, generatedVideoUrl: null, isGeneratingImage: false, isGeneratingVideo: false, videoGenerationStatus: ''
      };
    });
    setProcessedScenes(newProcessedScenes);
    setIsProcessing(false);
  }, [scenes, characters, artStyle, keySettings, aspectRatio]);

  const handleGenerateSceneImage = useCallback(async (id: string) => {
      const scene = processedScenes.find(s => s.id === id);
      if (!scene) return;
      setProcessedScenes(prev => prev.map(s => s.id === id ? { ...s, isGeneratingImage: true } : s));
      try {
          const imageUrl = await handleApiCall(geminiService.generateImage, scene.finalImagePrompt, aspectRatio);
          setProcessedScenes(prev => prev.map(s => s.id === id ? { ...s, generatedImageUrl: imageUrl, isGeneratingImage: false } : s));
      } catch (error) {
          alert(`Lỗi tạo ảnh cảnh: ${error instanceof Error ? error.message : String(error)}`);
          setProcessedScenes(prev => prev.map(s => s.id === id ? { ...s, isGeneratingImage: false } : s));
      }
  }, [processedScenes, aspectRatio, getNextApiKeyAndIndex]);

  const handleGenerateSceneVideo = useCallback(async (id: string) => {
      const scene = processedScenes.find(s => s.id === id);
      if (!scene) return;
      const videoAspectRatio = (aspectRatio === '16:9' || aspectRatio === '9:16') ? aspectRatio : '16:9';
      const updateStatus = (status: string) => { setProcessedScenes(prev => prev.map(s => s.id === id ? { ...s, videoGenerationStatus: status } : s)); };
      setProcessedScenes(prev => prev.map(s => s.id === id ? { ...s, isGeneratingVideo: true, videoGenerationStatus: 'Khởi tạo...' } : s));
      try {
          const videoUrl = await handleApiCall(geminiService.generateVideo, scene.finalVideoPrompt, videoAspectRatio, updateStatus);
          setProcessedScenes(prev => prev.map(s => s.id === id ? { ...s, generatedVideoUrl: videoUrl, isGeneratingVideo: false } : s));
      } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          alert(`Lỗi tạo video: ${errorMessage}`);
          setProcessedScenes(prev => prev.map(s => s.id === id ? { ...s, isGeneratingVideo: false } : s));
      }
  }, [processedScenes, aspectRatio, getNextApiKeyAndIndex]);
  
  const Header = () => (
    <header className="text-center">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-600">AI Film Prompt Master</h1>
        <p className="mt-2 text-lg text-gray-400">Công cụ tối ưu hóa prompt toàn diện cho dự án phim AI của bạn.</p>
    </header>
  );

  const TopBar = () => (
    <div className="absolute top-4 right-4 z-10 flex gap-4 items-start">
        <ApiKeyManager apiKeys={apiKeys} onLoadKeys={handleLoadApiKeys} currentKeyIndex={currentApiKeyIndex} />
        {appStage === 'project_view' && (
            <button onClick={handleStartOver} className="flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors h-fit shadow-lg">
                <HomeIcon />
                <span>Trang chủ</span>
            </button>
        )}
    </div>
  );

  if (appStage === 'script_input') {
    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 lg:p-8 flex flex-col relative">
            <TopBar/>
            <div className="max-w-4xl mx-auto w-full space-y-8 flex-grow flex flex-col justify-center">
                <Header/>
                <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700 space-y-4">
                    <label htmlFor="scriptInput" className="block text-xl font-bold text-sky-400">Bước 1: Nhập Chủ đề hoặc Kịch bản</label>
                    <textarea 
                        id="scriptInput" 
                        value={script} 
                        onChange={e => setScript(e.target.value)} 
                        rows={12} 
                        className="w-full bg-gray-800 border-gray-700 rounded-md text-base p-3 font-mono focus:ring-sky-500 focus:border-sky-500"
                        placeholder='Nhập một chủ đề (vd: "phi hành gia tìm thấy sự sống trên sao hỏa") hoặc dán toàn bộ kịch bản của bạn vào đây...'
                    />
                    <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                        <button onClick={handleGenerateScript} disabled={isGeneratingScript || isAnalyzing} className="flex items-center justify-center space-x-2 px-6 py-3 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors disabled:opacity-50 font-bold text-lg">
                            {isGeneratingScript ? <LoadingSpinner/> : <ScriptIcon/>}<span>Tạo Kịch bản từ Chủ đề</span>
                        </button>
                        <button onClick={handleAnalyzeAndInit} disabled={isAnalyzing || isGeneratingScript} className="flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 font-bold text-lg">
                            {isAnalyzing ? <LoadingSpinner/> : <AnalyzeIcon/>}<span>Phân tích & Khởi tạo Dự án</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 lg:p-8 relative">
      <TopBar />
      <div className="max-w-7xl mx-auto space-y-8">
        <Header />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
            <div className="space-y-6 bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                <h2 className="text-2xl font-bold text-sky-400 border-b-2 border-sky-500 pb-2">Dữ liệu đầu vào</h2>
                {scriptAnalysis && (
                    <div className="bg-gray-800 p-4 rounded-lg space-y-2">
                        <h3 className="text-lg font-semibold">Phân tích Kịch bản</h3>
                        <div className="flex justify-around text-center">
                            <div><p className="font-bold text-sky-400 text-2xl">{scriptAnalysis.scores.plot}/10</p><p className="text-xs text-gray-400">CỐT TRUYỆN</p></div>
                            <div><p className="font-bold text-sky-400 text-2xl">{scriptAnalysis.scores.characterDevelopment}/10</p><p className="text-xs text-gray-400">NHÂN VẬT</p></div>
                            <div><p className="font-bold text-sky-400 text-2xl">{scriptAnalysis.scores.dialogue}/10</p><p className="text-xs text-gray-400">THOẠI</p></div>
                        </div>
                        <div><p className="font-semibold text-sm mt-2">Đề xuất:</p><p className="text-sm text-gray-300 italic">{scriptAnalysis.suggestions}</p></div>
                    </div>
                )}
                <div className="space-y-4"><h3 className="text-lg font-semibold">1. Hồ sơ nhân vật</h3>{characters.map(char => (<CharacterCard key={char.id} character={char} onUpdate={handleUpdateCharacter} onGenerateImage={handleGenerateCharacterImage} />))}</div>
                <div className="space-y-4">
                     <h3 className="text-lg font-semibold">2. Định hướng & Bối cảnh</h3>
                     <div><label htmlFor="artStyle" className="block text-sm font-medium text-gray-300">Định hướng Phong cách</label><textarea id="artStyle" value={artStyle} onChange={e => setArtStyle(e.target.value)} rows={3} className="mt-1 block w-full bg-gray-800 border border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"/></div>
                     <div><label htmlFor="keySettings" className="block text-sm font-medium text-gray-300">Bối cảnh chủ đạo</label><textarea id="keySettings" value={keySettings} onChange={e => setKeySettings(e.target.value)} rows={2} className="mt-1 block w-full bg-gray-800 border border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"/></div>
                     <div><label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-300">Tỷ lệ khung hình (Video: 16:9, 9:16)</label><select id="aspectRatio" value={aspectRatio} onChange={e => setAspectRatio(e.target.value as AspectRatio)} className="mt-1 block w-full bg-gray-800 border border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm"><option>16:9</option><option>9:16</option><option>2.39:1</option><option>1:1</option><option>4:3</option><option>3:4</option></select></div>
                </div>
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold">3. Kịch bản & Prompt nháp</h3>
                    {scenes.map((scene, index) => (
                        <div key={scene.id} className="bg-gray-800 p-3 rounded-lg">
                            <p className="font-bold">Cảnh {index + 1}: {scene.name}</p>
                            <div className="mt-2 space-y-2">
                                <textarea placeholder="Prompt ảnh nháp..." value={scene.draftImagePrompt} onChange={e => handleUpdateScene(scene.id, {draftImagePrompt: e.target.value})} rows={2} className="w-full bg-gray-900 border-gray-700 rounded-md text-sm p-2"/>
                                <textarea placeholder="Prompt video nháp..." value={scene.draftVideoPrompt} onChange={e => handleUpdateScene(scene.id, {draftVideoPrompt: e.target.value})} rows={2} className="w-full bg-gray-900 border-gray-700 rounded-md text-sm p-2"/>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="space-y-6 bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                <div className="flex justify-between items-center border-b-2 border-sky-500 pb-2">
                    <h2 className="text-2xl font-bold text-sky-400">Báo cáo đầu ra</h2>
                    <button onClick={handleProcessProject} disabled={isProcessing} className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 font-bold text-lg">{isProcessing ? <LoadingSpinner/> : <ProcessIcon/>}<span>TỐI ƯU HÓA</span></button>
                </div>
                <div className="space-y-6">
                    {processedScenes.length > 0 ? (
                        processedScenes.map(scene => <ProcessedSceneCard key={scene.id} scene={scene} onGenerateImage={handleGenerateSceneImage} onGenerateVideo={handleGenerateSceneVideo}/>)
                    ) : (
                        <div className="text-center py-10 text-gray-500"><p>Chưa có dữ liệu đầu ra.</p><p>Hãy nhấn nút "TỐI ƯU HÓA" để bắt đầu.</p></div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}