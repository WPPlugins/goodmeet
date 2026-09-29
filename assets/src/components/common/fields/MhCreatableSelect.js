import CreatableSelect from 'react-select/creatable';
import { useGoodmeetAdmin } from '../../../App/GoodmeetAdminContext';
import { langString, select2Styles } from '../../../Helpers';
import MhProBadge from '../MhProBadge';

const MhCreatableSelect = ({ 
	label, 
	description, 
	value, 
	onChange, 
	placeholder,
	disabled, 
	isLocked, 
	isNew = false,
	isMulti = true,
	styles = select2Styles()
}) => {
	const { openProModal } = useGoodmeetAdmin();

	return (
		<div className="gmt-form-group">
			<label>
				{label}
				{description && <small className="description">{description}</small>}
			</label>
			<div className="input-wrapper">
				<div className={`gmt-select2-wrapper ${disabled ? 'disabled' : ''}`}>
					<CreatableSelect
						isMulti={isMulti}
						placeholder={placeholder}
						value={value}
						onChange={onChange}
						styles={styles}
						isDisabled={disabled}
						className={disabled ? 'gmt-select2-field gmt-locked' : 'gmt-select2-field'}
					/>
					{disabled && <div className="goodmeet_disabled" onClick={openProModal}></div>}
					{isLocked && <MhProBadge onClick={openProModal} />}
					{isNew && <span className="gmt-new-tag" style={{ marginLeft: isLocked ? '10px' : '0px' }}>{langString('new')}</span>}
				</div>
			</div>
		</div>
	);
};

export default MhCreatableSelect;