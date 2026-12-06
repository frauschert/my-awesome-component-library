import React, { BaseSyntheticEvent, useCallback } from 'react'

import { useFileUpload } from '@frauschert/react-hooks'
import FileUpload from './FileUpload'

import './fileupload.scss'

export interface FileUploaderProps {
    onChange?: (files: FileList | null) => void
    accept?: string
    multiple?: boolean
    disabled?: boolean
    ariaLabel?: string
}

const overrideEventDefault = (ev: Event | BaseSyntheticEvent) => {
    ev.preventDefault()
    ev.stopPropagation()
}

const FileUploader: React.FC<FileUploaderProps> = ({
    onChange,
    accept,
    multiple,
    disabled = false,
    ariaLabel = 'Upload file',
}) => {
    const {
        dragging,
        files,
        onDragEnter,
        onDragLeave,
        onDrop,
        fileUploaderInputRef,
        onFileChanged,
        onSelectFileClick,
    } = useFileUpload()

    const handleSelectFileClick = useCallback(() => {
        if (disabled) return
        onSelectFileClick()
    }, [disabled, onSelectFileClick])

    const handleDrop = useCallback(
        (event: React.DragEvent<HTMLElement>) => {
            if (disabled) {
                overrideEventDefault(event)
                return
            }
            onDrop(event)
            if (event.dataTransfer?.files?.length) {
                onChange?.(event.dataTransfer.files)
            }
        },
        [disabled, onChange, onDrop]
    )

    const handleFileChanged = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            onFileChanged(event)
            onChange?.(event.target.files)
        },
        [onChange, onFileChanged]
    )

    return (
        <FileUpload
            dragging={disabled ? false : dragging}
            files={files}
            onSelectFileClick={handleSelectFileClick}
            onDrag={overrideEventDefault}
            onDragStart={overrideEventDefault}
            onDragEnd={overrideEventDefault}
            onDragOver={overrideEventDefault}
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDrop={handleDrop}
        >
            <input
                ref={fileUploaderInputRef}
                type="file"
                className="file-uploader__input"
                accept={accept}
                multiple={multiple}
                disabled={disabled}
                aria-label={ariaLabel}
                onChange={handleFileChanged}
            />
        </FileUpload>
    )
}

export default FileUploader
