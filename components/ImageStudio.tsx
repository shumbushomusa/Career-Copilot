import React, { useState } from 'react';
import { ImageAspectRatio, ImageSize } from '../types';
import { generateProfessionalHeadshot, editImage } from '../services/geminiService';
import { PhotoIcon, PencilSquareIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const ImageStudio: React.FC = () => {
  const [mode, setMode] = useState<'create' | 'edit'>('create');
  const [prompt, setPrompt] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Gen Options
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio>(ImageAspectRatio.SQUARE);
  const [size, setSize] = useState<ImageSize>(ImageSize.SIZE_1K);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setGeneratedImages([]);
    try {
      const images = await generateProfessionalHeadshot(prompt, aspectRatio, size);
      setGeneratedImages(images);
    } catch (e) {
      alert("Failed to generate image.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!selectedImage || !prompt) return;
    setLoading(true);
    try {
      const result = await editImage(selectedImage, prompt);
      if (result) {
        setGeneratedImages([result]);
      } else {
        alert("No result returned from edit.");
      }
    } catch (e) {
      alert("Failed to edit image.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex gap-4 border-b border-slate-200 pb-2">
        <button 
          onClick={() => setMode('create')}
          className={`pb-2 px-4 font-medium ${mode === 'create' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
        >
          Generate Headshot
        </button>
        <button 
          onClick={() => setMode('edit')}
          className={`pb-2 px-4 font-medium ${mode === 'edit' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
        >
          Edit Photo
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-6 bg-white p-6 rounded-xl shadow-sm h-fit">
          {mode === 'create' ? (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea 
                  className="w-full border rounded-lg p-2 h-24 text-sm"
                  placeholder="e.g. A smiling woman in a navy blazer against a grey studio background"
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Aspect Ratio</label>
                <select 
                  className="w-full border rounded-lg p-2 text-sm"
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as ImageAspectRatio)}
                >
                  {Object.values(ImageAspectRatio).map(ar => (
                    <option key={ar} value={ar}>{ar}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Size</label>
                <select 
                  className="w-full border rounded-lg p-2 text-sm"
                  value={size}
                  onChange={(e) => setSize(e.target.value as ImageSize)}
                >
                  {Object.values(ImageSize).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <button 
                onClick={handleGenerate}
                disabled={loading || !prompt}
                className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? "Generating..." : "Generate"}
              </button>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Upload Photo</label>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"/>
              </div>
               {selectedImage && (
                <div className="mt-2 relative rounded-lg overflow-hidden border">
                  <img src={selectedImage} alt="Preview" className="w-full h-auto" />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Edit Instruction</label>
                <textarea 
                  className="w-full border rounded-lg p-2 h-24 text-sm"
                  placeholder="e.g. Change the background to an office setting"
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                />
              </div>
              <button 
                onClick={handleEdit}
                disabled={loading || !prompt || !selectedImage}
                className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? "Editing..." : "Apply Edit"}
              </button>
            </>
          )}
        </div>

        {/* Results */}
        <div className="lg:col-span-2 bg-slate-100 rounded-xl p-6 min-h-[400px] flex items-center justify-center">
          {loading ? (
             <div className="text-slate-500 animate-pulse">Processing High Quality Image...</div>
          ) : generatedImages.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 w-full">
              {generatedImages.map((img, idx) => (
                <div key={idx} className="relative group rounded-xl overflow-hidden shadow-lg bg-white">
                  <img src={img} alt="Result" className="w-full h-auto" />
                  <a 
                    href={img} 
                    download={`headshot-${idx}.png`}
                    className="absolute top-4 right-4 bg-white/90 p-2 rounded-full text-slate-700 opacity-0 group-hover:opacity-100 transition shadow-sm hover:bg-white"
                  >
                    <ArrowDownTrayIcon className="w-6 h-6" />
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-slate-400 flex flex-col items-center">
              <PhotoIcon className="w-16 h-16 mb-2" />
              <p>Generated results will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageStudio;
