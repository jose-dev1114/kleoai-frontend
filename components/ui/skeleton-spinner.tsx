import React from 'react';
import styles from './skeleton-spinner.module.scss';

interface SkeletonSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  count?: number;
  className?: string;
}

const SkeletonSpinner: React.FC<SkeletonSpinnerProps> = ({ 
  size = 'medium', 
  count = 3,
  className = '' 
}) => {
  return (
    <div className={`${styles.skeletonContainer} ${styles[size]} ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className={styles.skeletonPhoto}>
          {index === 0 && (
            <div className={styles.spinner}>
              <div className={styles.spinnerInner}></div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default SkeletonSpinner;
