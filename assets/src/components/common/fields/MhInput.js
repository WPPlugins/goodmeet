// MhInput.js
import { useGoodmeetAdmin } from "../../../App/GoodmeetAdminContext";
import { langString } from '../../../Helpers';
import MhProBadge from '../MhProBadge';

const MhInput = ({ label, description, hint, placeholder, type, value, onChange, name, required, maxLength, disabled, isLocked, isNew = false }) => {
  const { openProModal } = useGoodmeetAdmin();
  return (
    <div className="gmt-form-group">
      <label>
        {label}
        <small className="description">
          {description}
        </small>
      </label>
      <div className="input-wrapper">
        <input
          placeholder={placeholder}
          type={type}
          className={`form-control ${isLocked ? 'gmt-locked' : ''}`}
          name={name}
          value={value}
          {...(required === "yes" && { required: true })}
          {...(maxLength && { maxLength: maxLength })}
          onChange={(e) => {
            if (maxLength && e.target.value.length > maxLength) {
              return;  // Prevent input if maxLength is exceeded
            }
            onChange(name, e.target.value);
          }}
         disabled={disabled} // Apply the disabled prop here
        />
  
        { disabled && ( <div className="goodmeet_disabled" onClick={openProModal}></div>)}
       
        {isLocked && <MhProBadge onClick={openProModal} className="input-pro" />}
        {isNew && <span className="gmt-new-tag" style={{ marginLeft: isLocked ? '10px' : '0px' }}>{langString('new')}</span>}
    
      </div>
    </div>
  );
};

export default MhInput;
