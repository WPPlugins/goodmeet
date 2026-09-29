import React from 'react';
import Select from 'react-select';
import { useGoodmeetAdmin } from '../../../App/GoodmeetAdminContext';
import { select2Styles } from '../../../Helpers';
import MhProBadge from '../MhProBadge';
import MhHint from '../MhHint';
const { __ } = wp.i18n;

const MhMultiSelect = ({
	label,
	hint,
	description,
	options = [],
	value = [],
	onChange,
	name,
	placeholder,
	disabled,
	isLocked,
	isMulti = true,
}) => {
	const { openProModal } = useGoodmeetAdmin();

	const normalizedValue = Array.isArray(value)
		? options.filter((opt) => value.includes(opt.value))
		: options.find((opt) => opt.value === value) || null;

	const handleChange = (selected) => {
		if (disabled) {
			return;
		}
		if (isMulti) {
			const slugs = Array.isArray(selected) ? selected.map((opt) => opt.value) : [];
			onChange(name, slugs);
			return;
		}
		onChange(name, selected ? selected.value : '');
	};

	return (
		<div className="gmt-form-group">
			<label>
				{label}
				{hint && <MhHint text={hint} />}
				{description && <small className="description">{description}</small>}
			</label>
			<div className="input-wrapper">
				<div className={`goodmeet-select2-wrapper ${disabled ? 'disabled' : ''}`}>
					<Select
						isMulti={isMulti}
						placeholder={placeholder || __('Select...', 'goodmeet')}
						value={normalizedValue}
						options={options}
						onChange={handleChange}
						styles={select2Styles()}
						isDisabled={disabled}
						classNamePrefix="goodmeet-select2"
						className={disabled ? 'goodmeet-select2-field goodmeet_locked' : 'goodmeet-select2-field'}
					/>
					{disabled && (
						<div className="goodmeet_disabled" onClick={openProModal}></div>
					)}
					{/*
					  * MhProBadge, the same mark every other field uses.
					  *
					  * This field is GoodMeet's own, so it kept a purple `Pro` pill
					  * from before the revamp while the fields beside it carried the
					  * dark lock badge. Two badges meaning the same thing, a row
					  * apart, reads as two different kinds of restriction.
					  */}
					{isLocked ? <MhProBadge onClick={openProModal} className="select-pro" /> : ''}
				</div>
			</div>
		</div>
	);
};

export default MhMultiSelect;
