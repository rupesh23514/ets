import React, { useState, useEffect, useRef } from 'react';

const Dropdown = ({ 
  trigger, 
  children, 
  className = '',
  placement = 'bottom-right',
  closeOnClick = true 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const closeDropdown = () => {
    setIsOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getDropdownPosition = () => {
    const baseClasses = 'absolute z-50 mt-2 bg-white rounded-lg shadow-lg border border-gray-200';
    
    switch (placement) {
      case 'bottom-left':
        return `${baseClasses} left-0`;
      case 'bottom-right':
        return `${baseClasses} right-0`;
      case 'top-left':
        return `${baseClasses} left-0 bottom-full mb-2 mt-0`;
      case 'top-right':
        return `${baseClasses} right-0 bottom-full mb-2 mt-0`;
      default:
        return `${baseClasses} right-0`;
    }
  };

  return (
    <div ref={dropdownRef} className={`relative inline-block ${className}`}>
      <div onClick={toggleDropdown} className="cursor-pointer">
        {React.cloneElement(trigger, { isOpen })}
      </div>
      
      {isOpen && (
        <div className={getDropdownPosition()}>
          <div 
            className="py-1" 
            onClick={closeOnClick ? closeDropdown : undefined}
          >
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dropdown;