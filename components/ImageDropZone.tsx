
import React, { useRef, ChangeEvent } from 'react';
import { UploadIcon } from './icons';

interface ImageUploadProps {
  onImageChange: (event: ChangeEvent<HTMLInputElement> | { target: { files: FileList | null } }) => void;
  displaySrc: string | null;
  isLoading: boolean;
  hasError: boolean;
}

const ImageDropZone: React.FC<ImageUploadProps> = ({ onImageChange, displaySrc, isLoading, hasError }) => {
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    if (!isLoading) {
      hiddenInputRef.current?.click();
    }
  };

  const fileInput = (
    <input
      ref={hiddenInputRef}
      id="image-upload"
      name="image-upload"
      type="file"
      className="sr-only"
      accept="image/png, image/jpeg, image/webp"
      onChange={onImageChange}
      disabled={isLoading}
    />
  );

  if (displaySrc) {
    return (
      <div className="space-y-4">
        <div className={`relative aspect-square w-full rounded-xl overflow-hidden bg-gray-100 ${hasError ? 'ring-2 ring-offset-2 ring-red-500' : 'ring-1 ring-gray-200'}`}>
          <img src={displaySrc} alt="Предпросмотр" className="w-full h-full object-contain" />
           {isLoading && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center">
              <svg className="animate-spin h-10 w-10 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={handleClick}
          disabled={isLoading}
          className="w-full flex items-center justify-center px-6 py-3 text-base font-semibold text-indigo-700 bg-indigo-100 rounded-lg hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
        >
          <UploadIcon className="w-5 h-5 mr-2" />
          Изменить изображение
        </button>
        {fileInput}
      </div>
    );
  }

  return (
    <div className={`aspect-square w-full flex items-center justify-center rounded-xl border-2 border-dashed ${hasError ? 'border-red-400 bg-red-50' : 'border-gray-300'}`}>
      <div className="text-center">
        <button
            type="button"
            onClick={handleClick}
            disabled={isLoading}
            className="inline-flex items-center justify-center px-6 py-3 text-base font-semibold text-white bg-indigo-600 rounded-lg shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 transition-all"
        >
            <UploadIcon className="w-6 h-6 mr-3" />
            Загрузить изображение
        </button>
        <p className="mt-4 text-sm text-gray-500">
            PNG, JPG, WEBP
        </p>
        {fileInput}
      </div>
    </div>
  );
};

export default ImageDropZone;
