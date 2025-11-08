import React, { useRef } from 'react';
import { ApiKey } from '../types';

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path d="M5.5 13a3.5 3.5 0 01-.369-6.98 4 4 0 117.753-1.977A4.5 4.5 0 1113.5 13H11V9.414l-1.293 1.293a1 1 0 01-1.414-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L13 9.414V13h-2.5z" />
        <path d="M3.5 16a1.5 1.5 0 001.5 1.5h10a1.5 1.5 0 001.5-1.5v-1a1 1 0 10-2 0v1a.5.5 0 01-.5.5h-10a.5.5 0 01-.5-.5v-1a1 1 0 10-2 0v1z" />
    </svg>
);

interface ApiKeyManagerProps {
  apiKeys: ApiKey[];
  onLoadKeys: (keys: string[]) => void;
  currentKeyIndex: number;
}

const ApiKeyManager: React.FC<ApiKeyManagerProps> = ({ apiKeys, onLoadKeys, currentKeyIndex }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const keys = text.split('\n').map(k => k.trim()).filter(Boolean);
        if (keys.length > 10) {
            alert("Bạn chỉ có thể tải lên tối đa 10 API keys.");
            keys.splice(10); // Limit to 10
        }
        onLoadKeys(keys);
      };
      reader.readAsText(file);
    }
    if(fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const getStatusChip = (status: ApiKey['status']) => {
    const baseClasses = 'px-2 py-0.5 text-xs font-semibold rounded-full';
    switch (status) {
      case 'ready': return <span className={`${baseClasses} bg-green-800 text-green-200`}>Sẵn sàng</span>;
      case 'used': return <span className={`${baseClasses} bg-blue-800 text-blue-200`}>Đã dùng</span>;
      case 'active': return <span className={`${baseClasses} bg-yellow-700 text-yellow-100 animate-pulse`}>Đang dùng</span>;
      case 'error': return <span className={`${baseClasses} bg-red-800 text-red-200`}>Lỗi</span>;
    }
  };

  const maskKey = (key: string) => {
    if (key.length < 8) return '***';
    return `${key.slice(0, 5)}...${key.slice(-4)}`;
  };

  return (
    <div className="bg-gray-800/60 p-3 rounded-lg border border-gray-700 w-full max-w-sm space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-gray-200">Quản lý API Key</h3>
        <button
          onClick={triggerFileInput}
          className="flex items-center space-x-2 px-3 py-1.5 text-sm bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          <UploadIcon />
          <span>Tải tệp (.txt)</span>
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".txt"
          className="hidden"
        />
      </div>
      <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
        {apiKeys.length === 0 ? (
          <p className="text-center text-gray-500 text-sm py-2">Chưa có API key nào.</p>
        ) : (
          apiKeys.map((apiKey, index) => (
            <div
              key={apiKey.id}
              className={`flex items-center justify-between p-2 rounded-md transition-all ${index === currentKeyIndex && apiKey.status !== 'error' ? 'bg-sky-900/50 ring-1 ring-sky-500' : 'bg-gray-700/50'}`}
              title={index === currentKeyIndex && apiKey.status !== 'error' ? 'Sử dụng tiếp theo' : ''}
            >
              <div className="flex items-center space-x-3">
                 <span className="text-gray-400 font-mono text-sm">{String(index + 1).padStart(2, '0')}</span>
                 <span className="font-mono text-gray-300">{maskKey(apiKey.key)}</span>
              </div>
              {getStatusChip(apiKey.status)}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ApiKeyManager;
