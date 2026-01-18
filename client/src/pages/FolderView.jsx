import React from 'react';
import { useParams } from 'react-router-dom';
import FileBrowser from '../components/FileBrowser/FileBrowser';

// folder view page - shows contents of a specific folder
const FolderView = () => {
  const { id } = useParams();
  return <FileBrowser folderId={id} />;
};

export default FolderView;
