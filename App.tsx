
import React, { useState, useCallback, ChangeEvent, useEffect } from 'react';
import { generateImageFromImageAndPrompt } from './services/geminiService';
import { SparklesIcon, ErrorIcon, DownloadIcon } from './components/icons';
import FilterBar from './components/FilterBar.jsx';
import ImageDropZone from './components/ImageDropZone';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64String = result.split(',')[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });


export default function App() {
  const [prompt, setPrompt] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Очищаем object URL, чтобы избежать утечек памяти при размонтировании компонента
  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement> | { target: { files: FileList | null } }) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setImageFile(file);
      setGeneratedImageUrl(null);
      setError(null);
      
      // Отзываем старый URL перед созданием нового, чтобы избежать утечек памяти
      if (imagePreviewUrl) {
          URL.revokeObjectURL(imagePreviewUrl);
      }

      const previewUrl = URL.createObjectURL(file);
      setImagePreviewUrl(previewUrl);
    }
  };

  const handleGenerate = useCallback(async () => {
    if (!imageFile || !prompt) {
      setError('Пожалуйста, загрузите изображение и введите промпт или выберите фильтр.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImageUrl(null);

    try {
      const base64Data = await fileToBase64(imageFile);
      const mimeType = imageFile.type;
      
      const resultBase64 = await generateImageFromImageAndPrompt(base64Data, mimeType, prompt);

      if (resultBase64) {
        setGeneratedImageUrl(`data:${mimeType};base64,${resultBase64}`);
      } else {
        throw new Error("API не вернуло изображение.");
      }

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Произошла непредвиденная ошибка.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, prompt]);

  const handleDownload = useCallback(() => {
    if (!generatedImageUrl) return;

    const link = document.createElement('a');
    link.href = generatedImageUrl;
    const mimeType = generatedImageUrl.split(';')[0].split(':')[1];
    const extension = mimeType.split('/')[1] || 'png';
    link.download = `ai-generated-image.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [generatedImageUrl]);

  const displaySrc = generatedImageUrl || imagePreviewUrl;

  return (
    <div className="min-h-screen w-full bg-gray-50 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 font-sans text-gray-800">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900">
            AI Фотостудия
          </h1>
          <p className="mt-3 text-lg text-gray-600">
            Преобразите ваши фотографии с помощью простой подсказки или фильтров.
          </p>
        </header>

        <main className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 space-y-6">
          <ImageDropZone
            onImageChange={handleImageChange}
            displaySrc={displaySrc}
            isLoading={isLoading}
            hasError={!!error}
          />

          {generatedImageUrl && !isLoading && (
            <button
              onClick={handleDownload}
              className="w-full flex items-center justify-center px-6 py-3 text-base font-semibold text-indigo-600 bg-white border border-indigo-600 rounded-lg shadow-sm hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 ease-in-out"
            >
              <DownloadIcon className="w-5 h-5 mr-2" />
              Скачать изображение
            </button>
          )}
          
          <FilterBar 
            currentPrompt={prompt}
            onFilterClick={setPrompt}
            disabled={isLoading}
          />
          
          {error && (
            <div className="flex items-center text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              <ErrorIcon className="h-5 w-5 mr-2 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <textarea
              rows={2}
              className="w-full px-4 py-3 text-base text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow disabled:bg-gray-100"
              placeholder="Введите ваш промпт или выберите фильтр выше..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading}
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading || !imageFile || !prompt}
              className="w-full flex items-center justify-center px-6 py-4 text-lg font-semibold text-white bg-indigo-600 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all duration-200 ease-in-out"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Генерация...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-6 h-6 mr-2" />
                  Сгенерировать
                </>
              )}
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
