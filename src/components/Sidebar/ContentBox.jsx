import { NavLink } from "react-router-dom";

export default function ContentBox({ heading, contentArr }) {
    const styles = {
        backgroundColor: "white",
        color: "#4F3861",
        display: "block",
        padding: "0.3rem",
        borderRadius: "6px",
        fontWeight: "600",
    };

    return (
        <div className="content-box">
            <p className="content-heading">{heading ? heading : "Default Heading"}</p>

            <div className="content-content">
                {contentArr && contentArr.map((content, index) => {
                    // If it's a placeholder (empty "to" property), render a div that looks like a link
                    if (!content.to) {
                        return (
                            <div
                                className="tab"
                                key={index}
                            >
                                <p><span>{content.icon}</span>{content.text}</p>
                            </div>
                        );
                    }
                    
                    // Otherwise render a real NavLink for actual pages
                    return (
                        <NavLink
                            to={content.to}
                            className="tab"
                            key={index}
                            style={({ isActive }) => (isActive ? styles : {})}
                        >
                            <p><span>{content.icon}</span>{content.text}</p>
                        </NavLink>
                    );
                })}
            </div>
        </div>
    );
}