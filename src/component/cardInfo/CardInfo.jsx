/* eslint-disable react/prop-types */
import React from "react";
function CardInfo({ title, icon, dropdownOptions }) {
    return (

        <div className="d-flex align-items-center icon_info">
            <div className="">
                <div className="card-icons d-flex justify-content-center align-items-center">
                    <i className={`bi ${icon}`}></i>
                </div>
            </div>
            <h5 className="info-card-title text-center flex-grow-1">{title}</h5>
            {dropdownOptions && (
                <div className="filter">
                    <button
                        className="icon btn btn-light"
                        data-bs-toggle="dropdown"
                        aria-label="Open filter options"
                    >
                        <i className="bi bi-three-dots"></i>
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end">
                        <li className="dropdown-header">
                            <h6>Filter</h6>
                        </li>
                        {dropdownOptions.map((option, index) => (
                            <li key={index}>
                                <a className="dropdown-item" href="#">
                                    {option}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>


    );
}

export default CardInfo




