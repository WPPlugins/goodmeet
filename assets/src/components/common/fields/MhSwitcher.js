const { __ } = wp.i18n;
import { useGoodmeetAdmin } from "../../../App/GoodmeetAdminContext";

const MhSwitcher = ({ label, description, checked, onChange, name, disabled, isLocked, isUpcomming = false }) => {
	const { openProModal } = useGoodmeetAdmin();

	return (
	  <div className="goodmeet-form-group">
		<label>
		  {label}
		  {description && <small className="description">{description}</small>}
		</label>
		<div className="input-wrapper">
		  <div className={`goodmeet-switch-field ${disabled ? 'disabled' : ''}`}>
			<input
			  type="checkbox"
			  id={name}
			  checked={checked}
			  onChange={() => onChange(name, !checked)}
			  disabled={disabled}
			/>
			<label htmlFor={name} className={`${isLocked ? 'goodmeet_locked' : ''}`}  {...(disabled && !isUpcomming && { onClick: openProModal })}></label>

			{ isLocked ? (<span className="goodmeet-pi-tag" onClick={openProModal}>{__('Upcomming', 'goodmeet')}</span>) : ''}
			{ isUpcomming ? (<span className="goodmeet-upcomming-tag">{__('Upcomming', 'goodmeet')}</span>) : ''}

		  </div>
		</div>
	  </div>
	);
};
  
export default MhSwitcher;
  