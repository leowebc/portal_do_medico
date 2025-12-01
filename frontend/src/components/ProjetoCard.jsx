import React from "react";

export default function ProjetoCard({
  title,
  logoSrc,
  url,
  gitUrl,
  description,
}) {
  return (
    <div className="bg-white rounded-xl shadow border border-gray-100 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        {logoSrc ? (
          <img src={logoSrc} alt={title} className="h-10 w-10 rounded-md object-contain bg-base-200" />
        ) : (
          <div className="h-10 w-10 rounded-md bg-base-200 flex items-center justify-center text-sm font-semibold text-gray-600">
            {title?.slice(0, 2)?.toUpperCase()}
          </div>
        )}
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
      </div>

      {description && (
        <p className="text-sm text-gray-600">{description}</p>
      )}

      <div className="mt-2 flex items-center gap-3 text-sm">
        {url && (
          <a href={url} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline">
            Visitar
          </a>
        )}
        {gitUrl && (
          <a href={gitUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline">
            Código
          </a>
        )}
      </div>
    </div>
  );
}





