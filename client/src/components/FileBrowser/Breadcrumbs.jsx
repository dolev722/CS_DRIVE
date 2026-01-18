import React from 'react';

const Breadcrumbs = ({ path, onNavigate }) => {
  return (
    <div className="breadcrumbs">
      <span 
        className="breadcrumb-item"
        onClick={() => onNavigate(-1)}
      >
        My Drive
      </span>
      {path.map((item, index) => (
        <React.Fragment key={item.id}>
          <span className="breadcrumb-separator">/</span>
          <span 
            className="breadcrumb-item"
            onClick={() => onNavigate(index)}
          >
            {item.name}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
};

export default Breadcrumbs;
