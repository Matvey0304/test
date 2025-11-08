
import React from 'react';

const filters = [
  { 
    id: 'cinematic', 
    name: 'Киношный', 
    prompt: 'применить кинематографическую цветокоррекцию в стиле teal-and-orange, добавить легкую зернистость пленки' 
  },
  { 
    id: 'vintage', 
    name: 'Винтаж',
    prompt: 'эффект винтажной фотографии, ретро эстетика, зернистая текстура пленки, выцветшие цвета'
  },
  { 
    id: 'bw', 
    name: 'Черно-белый',
    prompt: 'преобразовать в черно-белую фотографию с высоким контрастом и глубокими тенями'
  },
];

export default function FilterBar({ currentPrompt, onFilterClick, disabled }) {
  return (
    <div className="flex justify-center items-center gap-2 sm:gap-4 -mt-2 mb-2">
      {filters.map((filter) => {
        const isSelected = currentPrompt === filter.prompt;
        return (
          <button
            key={filter.id}
            onClick={() => onFilterClick(isSelected ? '' : filter.prompt)}
            disabled={disabled}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-colors duration-200 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed
              ${isSelected
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'
              }`}
          >
            {filter.name}
          </button>
        )
      })}
    </div>
  );
}
