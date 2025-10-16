import { useRef, useEffect, useState } from 'react';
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
import { ArrowDownToLine, X } from 'lucide-react';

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
  deleteFile = true,
  onUploadedIdsChange = () => {},
  onDeleteUploadedId = () => {},
  uploadableId,
  uploadableType,
  acceptedFileTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  endpoint = '/uploads',
  upload = true,
}) => {
  const pondRef = useRef();
  const [defaultFiles, setDefaultFiles] = useState([]);

  useEffect(() => {
    const mapped = (files || []).map((file) => ({
      source: String(file.id),
      id: file.id,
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
    }));
    setDefaultFiles(mapped);
    if (files.length) Fancybox.bind('[data-fancybox]', {});
    return () => {
      Fancybox.destroy();
    };
  }, [files]);

  const serverOptions = {
    process: async (fieldName, file, metadata, load, error, progress, abort) => {
      const formData = new FormData();
      formData.append('files[]', file, file.name);
      if (uploadableId) formData.append('uploadable_id', uploadableId);
      if (uploadableType) formData.append('uploadable_type', uploadableType);
      try {
        const onUploadProgress = (e) => {
          progress(e.lengthComputable, e.loaded, e.total);
        };
        const {
          data: { data: payload },
        } = await axiosClient.post(endpoint, formData, { onUploadProgress });

        const uploadFiles = payload.map((p) => {
          load(String(p.id));
          return p.id;
        });

        onUploadedIdsChange(uploadFiles);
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
      const fileId = parseInt(uniqueFileId, 10);
      // eliminar el archivo del servidor
      axiosClient.delete(`/uploads/${fileId}`).catch((err) => {
        console.error(err);
      });

      onDeleteUploadedId(fileId);
      load();
    },
    remove: (source, load) => {
      load();
    },
  };

  const remove = (id) => {
    // eliminar del filepond
    setDefaultFiles((prev) => prev.filter((file) => file.source !== id.toString()));
    // eliminar del estado padre
    onDeleteUploadedId(id);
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
          server={upload ? serverOptions : undefined}
          instantUpload={upload}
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
                  className="transition-[box-shadow_.25s_ease-in] size-6 z-10 absolute top-3 left-3 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center cursor-pointer text-white"
                  type="button"
                  data-align="left"
                  onClick={() => remove(file.source)}
                >
                  <X className="size-4 " />
                </button>
              )}
              <button
                className="absolute bg-black/50 rounded-full size-6 flex items-center justify-center cursor-pointer z-10 top-3 right-3 text-white"
                type="button"
                data-align="right"
                title="Descargar"
                onClick={() => download(file)}
              >
                <ArrowDownToLine className="size-4 " />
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
                    <i className={`fa-solid text-[${docIconSize}em] ${getFileInfo()?.icon}`}></i>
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
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      name: PropTypes.string,
      type: PropTypes.string,
      url: PropTypes.string,
    })
  ),
  gridColumns: PropTypes.number,
  previewHeight: PropTypes.number,
  defaultItemClass: PropTypes.string,
  docIconSize: PropTypes.number,
  readOnly: PropTypes.bool,
  deleteFile: PropTypes.bool,
  onUploadedIdsChange: PropTypes.func,
  onDeleteUploadedId: PropTypes.func,
  uploadableId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  uploadableType: PropTypes.string,
  acceptedFileTypes: PropTypes.oneOfType([PropTypes.arrayOf(PropTypes.string), PropTypes.string]),
  endpoint: PropTypes.string,
  upload: PropTypes.bool,
};
