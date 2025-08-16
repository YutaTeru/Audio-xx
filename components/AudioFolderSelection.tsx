
import React from 'react';
import { BackArrowIcon } from './icons/BackArrowIcon';
import { FolderIcon } from './icons/FolderIcon';

interface AudioFolderSelectionProps {
  onSelectFolder: (folderName: string) => void;
  onBackToTitle: () => void;
}

const folders = [
    { name: 'English Audio 1', path: '1' },
    { name: 'English Audio 2', path: '2' },
    { name: 'English Audio 3', path: '3' },
];

const AudioFolderSelection: React.FC<AudioFolderSelectionProps> = ({ onSelectFolder, onBackToTitle }) => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 flex flex-col">
       <div className="flex-grow container mx-auto p-4 md:p-6 lg:p-8 flex flex-col">
            <div className="flex-shrink-0 flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <button 
                        onClick={onBackToTitle} 
                        className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors"
                        aria-label="Back to Title Screen"
                    >
                        <BackArrowIcon className="w-6 h-6" />
                    </button>
                    <h2 className="text-2xl font-bold text-slate-100">Select a Folder</h2>
                </div>
            </div>
            <div className="bg-slate-800/50 rounded-lg shadow-lg overflow-hidden">
                <ul className="divide-y divide-slate-700">
                    {folders.map((folder) => (
                        <li key={folder.path}>
                            <button
                                onClick={() => onSelectFolder(folder.path)}
                                className="w-full text-left p-4 flex items-center gap-4 transition-colors duration-200 hover:bg-slate-700/50"
                            >
                                <FolderIcon className="w-6 h-6 text-slate-400 flex-shrink-0" />
                                <span className="flex-grow text-slate-200">{folder.name}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
       </div>
    </div>
  );
};

export default AudioFolderSelection;
