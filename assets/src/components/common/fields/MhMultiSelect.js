import React from 'react';
import Select from 'react-select';
import { useGoodmeetAdmin } from '../../../App/GoodmeetAdminContext';
import { select2Styles } from '../../../Helpers';
const { __ } = wp.i18n;

const MhMultiSelect = ({
	label,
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
		<div className="goodmeet-form-group">
			<label>
				{label}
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
						<div className="goodmeet-disabled" onClick={openProModal}></div>
					)}
					{isLocked && (
						<span className="goodmeet-pi-tag select-pro" onClick={openProModal}>
							{__('Pro', 'goodmeet')}
						</span>
					)}
				</div>
			</div>
		</div>
	);
};

export default MhMultiSelect;
