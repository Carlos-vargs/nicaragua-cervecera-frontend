import React, { useRef, useEffect, useState } from 'react';
import { FilePond, registerPlugin } from 'react-filepond';
import FilePondPluginFileValidateType from 'filepond-plugin-file-validate-type';
import FilePondPluginImagePreview from 'filepond-plugin-image-preview';
import FilePondPluginFilePoster from 'filepond-plugin-file-poster';
import FilePondPluginImageOverlay from 'filepond-plugin-image-overlay';
import FilePondPluginPdfPreview from 'filepond-plugin-pdf-preview';
import 'filepond/dist/filepond.min.css';
import 'filepond-plugin-image-preview/dist/filepond-plugin-image-preview.min.css';
import 'filepond-plugin-file-poster/dist/filepond-plugin-file-poster.min.css';
import 'filepond-plugin-image-overlay/dist/filepond-plugin-image-overlay.min.css';
import 'filepond-plugin-pdf-preview/dist/filepond-plugin-pdf-preview.min.css';
import '@fancyapps/ui/dist/fancybox/fancybox.css';
import { Fancybox } from '@fancyapps/ui';
import PropTypes from 'prop-types';
import axiosClient from '../services/axios';
import { toast } from 'react-toastify';

registerPlugin(
  FilePondPluginFileValidateType,
  FilePondPluginImagePreview,
  FilePondPluginFilePoster,
  FilePondPluginImageOverlay,
  FilePondPluginPdfPreview
);

// Utility helpers: backend returns full URL already
const generateFileUrl = (url) => url;
const getFileInfo = () => ({ icon: 'fa-file', color: '#333' });
const isImageType = (type) => !!type && type.startsWith('image/');

const FilePondUploader = ({
  files = [],
  gridColumns = 7,
  previewHeight = 160,
  defaultItemClass = 'h-40 w-[187px]',
  docIconSize = 8,
  readOnly = false,
  deleteFile = false,
  onFileUploaded,
  uploadableId,
  uploadableType,
  acceptedFileTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  endpoint = '/uploads',
}) => {
  const pondRef = useRef();
  const [myFiles, setMyFiles] = useState([]);
  const [defaultFiles, setDefaultFiles] = useState([]);

  useEffect(() => {
    setDefaultFiles(
      (files || []).map((file) => ({
        source: String(file.id),
        options: {
          type: 'local',
          file: {
            name: file.name,
            type: file.type,
          },
          metadata: {
            poster: generateFileUrl(file.url),
          },
        },
      }))
    );
    if (files.length) Fancybox.bind('[data-fancybox]', {});
    return () => {
      Fancybox.destroy();
    };
  }, [files]);


  const serverOptions = {
    process: async (fieldName, file, metadata, load, error, progress, abort) => {
      const formData = new FormData();
      // Backend expects an array key: files[]
      formData.append('files[]', file, file.name);
      if (uploadableId) formData.append('uploadable_id', uploadableId);
      if (uploadableType) formData.append('uploadable_type', uploadableType);
      try {
        const onUploadProgress = (e) => {
          progress(e.lengthComputable, e.loaded, e.total);
        };
        const response = await axiosClient.post(endpoint, formData, { onUploadProgress });
        // Backend returns an array of uploads; pick first if array, else object
        const first = Array.isArray(response.data) ? response.data[0] : response.data;
        const uploadedId = first?.id ?? null;
        if (uploadedId != null) {
          load(String(uploadedId));
        } else {
          load(file.name);
        }
        if (onFileUploaded) onFileUploaded(first);
      } catch (err) {
        error(err.response?.data?.message || err.message || 'Error al cargar el archivo');
      }
      return {
        abort: () => {
          error('Carga abortada por el usuario');
          abort();
        },
      };
    },
    revert: (uniqueFileId, load) => {
      load();
    },
    remove: (source, load) => {
      load();
    },
  };

  const remove = (id) => {
    setDefaultFiles((prev) => prev.filter((file) => file.source !== id.toString()));
  };

  const download = async (file) => {
    try {
      const url = generateFileUrl(file.options.metadata.poster);
      const response = await axiosClient.get(url, { responseType: 'blob' });
      if (response.status === 200) {
        const downloadUrl = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.setAttribute('download', file.options.file.name);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('¡Éxito! El archivo se ha descargado satisfactoriamente.');
      } else {
        toast.error('Lo sentimos, no se pudo descargar el archivo.');
      }
    } catch (err) {
      console.error('[FilePondUploader] download error', err);
      toast.error('Lo sentimos, hubo un error al procesar la descarga.');
    }
  };

  return (
    <div>
      {!readOnly && (
        <FilePond
          ref={pondRef}
          name="files"
          labelIdle={
            "Arrastra y suelta tus archivos o <span class='filepond--label-action'>Explora</span>"
          }
          allowMultiple={true}
          className={`filepond fp-grid fp-bordered [--fp-grid:${gridColumns}] cursor-pointer`}
          acceptedFileTypes={acceptedFileTypes}
          allowImagePreview={true}
          allowFilePoster={true}
          files={myFiles}
          onupdatefiles={setMyFiles}
          server={serverOptions}
          imagePreviewHeight={previewHeight}
          filePosterHeight={previewHeight}
          pdfPreviewHeight={previewHeight}
          allowPdfPreview={true}
          pdfComponentExtraParams="toolbar=1&navpanes=1&scrollbar=0&statusbar=0&zoom=1&messages=0&view=fit&page=1"
          title="Arrastra y suelta tus archivos"
        />
      )}
      <div>
        <ul className="flex flex-wrap gap-2">
          {defaultFiles.map((file) => (
            <li
              key={file.source}
              title={file.options.file.name}
              className={`relative rounded-lg flex flex-col justify-center bg-gray-300 border border-[#e5e7eb] overflow-hidden ${defaultItemClass}`}
            >
              {!readOnly && deleteFile && (
                <button
                  className="transition-[box-shadow_.25s_ease-in] z-10 absolute top-3 left-3 bg-red-500 hover:bg-red-600 rounded-full text-white hover:shadow-[0_0_0_0.125em_hsla(0,0%,100%,.9)]"
                  type="button"
                  data-align="left"
                  onClick={() => remove(file.source)}
                >
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 26 26"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M11.586 13l-2.293 2.293a1 1 0 0 0 1.414 1.414L13 14.414l2.293 2.293a1 1 0 0 0 1.414-1.414L14.414 13l2.293-2.293a1 1 0 0 0-1.414-1.414L13 11.586l-2.293-2.293a1 1 0 0 0-1.414 1.414L11.586 13z"
                      fill="currentColor"
                      fillRule="nonzero"
                    ></path>
                  </svg>
                </button>
              )}
              <button
                className="absolute bg-[rgba(0,0,0,.5)] rounded-full w-[26px] h-[26px] flex items-center justify-center z-10 top-3 right-3 text-white"
                type="button"
                data-align="right"
                title="Descargar"
                onClick={() => download(file)}
              >
                <i className="fa-solid fa-circle-down text-xl"></i>
              </button>
              <a className="relative" href={file.options.metadata.poster} data-fancybox="gallery">
                {isImageType(file.options.file.type) ? (
                  <img
                    className="object-contain mx-auto"
                    src={file.options.metadata.poster}
                    alt={file.options.file.name}
                  />
                ) : (
                  <span
                    title={file.options.file.name}
                    className={`flex justify-center items-center text-[${getFileInfo()?.color}]`}
                  >
                    <i
                      className={`fa-solid text-[${docIconSize}em] ${getFileInfo()?.icon}`}
                    ></i>
                  </span>
                )}
              </a>
              <span className="absolute text-slate-800 line-clamp-1 w-full text-center bottom-[0px]">
                {file.options.file.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default FilePondUploader;

FilePondUploader.propTypes = {
  files: PropTypes.arrayOf(
    PropTypes.shape({ id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]), name: PropTypes.string, type: PropTypes.string, url: PropTypes.string })
  ),
  gridColumns: PropTypes.number,
  previewHeight: PropTypes.number,
  defaultItemClass: PropTypes.string,
  docIconSize: PropTypes.number,
  readOnly: PropTypes.bool,
  deleteFile: PropTypes.bool,
  onFileUploaded: PropTypes.func,
  uploadableId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  uploadableType: PropTypes.string,
  acceptedFileTypes: PropTypes.oneOfType([PropTypes.arrayOf(PropTypes.string), PropTypes.string]),
  endpoint: PropTypes.string,
};
