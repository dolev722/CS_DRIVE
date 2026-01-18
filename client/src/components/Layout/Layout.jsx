import React from 'react';
import TopNav from './TopNav';
import SideNav from './SideNav';
import { FileActionsProvider, useFileActions } from '../../context/FileActionsContext';
import NewFileDialog from '../FileBrowser/NewFileDialog';
import NewFolderDialog from '../FileBrowser/NewFolderDialog';
import UploadDialog from '../FileBrowser/UploadDialog';
import UploadFolderDialog from '../FileBrowser/UploadFolderDialog';
import './Layout.css';

// Inner layout component that uses the context
const LayoutContent = ({ children }) => {
  const {
    showNewFileDialog,
    showNewFolderDialog,
    showUploadFileDialog,
    showUploadFolderDialog,
    closeNewFileDialog,
    closeNewFolderDialog,
    closeUploadFileDialog,
    closeUploadFolderDialog,
    handleCreateFile,
    handleCreateFolder,
    handleUploadFile,
    handleUploadFolder,
  } = useFileActions();

  return (
    <div className="app-container">
      <TopNav />
      <div className="main-container">
        <SideNav />
        <main className="content-area">
          {children}
        </main>
      </div>

      {/* Global Dialogs */}
      {showNewFileDialog && (
        <NewFileDialog
          onSubmit={handleCreateFile}
          onClose={closeNewFileDialog}
        />
      )}

      {showNewFolderDialog && (
        <NewFolderDialog
          onSubmit={handleCreateFolder}
          onClose={closeNewFolderDialog}
        />
      )}

      {showUploadFileDialog && (
        <UploadDialog
          onSubmit={handleUploadFile}
          onClose={closeUploadFileDialog}
        />
      )}

      {showUploadFolderDialog && (
        <UploadFolderDialog
          onSubmit={handleUploadFolder}
          onClose={closeUploadFolderDialog}
        />
      )}
    </div>
  );
};

// layout wrapper - combines topnav, sidenav, and main content area
// follows single responsibility - just layout composition
const Layout = ({ children }) => {
  return (
    <FileActionsProvider>
      <LayoutContent>{children}</LayoutContent>
    </FileActionsProvider>
  );
};

export default Layout;
