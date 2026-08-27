import './FileTable.css';

const FileTable = ({ files, onFileClick }) => {
    return (
        <div className="file-table-container">
            <h3 className="file-table-title">Recent Files</h3>
            <table className="file-table">
                <thead>
                    <tr>
                        <th>File Name</th>
                        <th>File Type</th>
                        <th>Status</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    {files.map((file) => (
                        <tr
                            key={file.id}
                            onClick={() => onFileClick && onFileClick(file)}
                            className="clickable-row"
                            title="Click to open chat"
                        >
                            <td className="file-table-filename">{file.fileName}</td>
                            <td>
                                <span className="file-type-badge">{file.type || 'File'}</span>
                            </td>
                            <td>
                                <span className={`file-table-status ${file.status?.toLowerCase()}`}>
                                    {file.status}
                                </span>
                            </td>
                            <td>
                                {file.createdAt}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default FileTable;
