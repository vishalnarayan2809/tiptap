// ContentBox component - Reusable navigation section container for the sidebar
// Creates organized groups of navigation links with icons and consistent styling
import { NavLink } from "react-router-dom";

/**
 * ContentBox component - Renders categorized navigation sections in the sidebar
 * 
 * Purpose:
 * - Organizes related features/tools into logical groups
 * - Provides consistent styling and behavior for navigation items
 * - Handles both active routes and placeholder items gracefully
 * - Supports icon-text combinations for clear visual hierarchy
 * 
 * Props:
 * - heading: Section title (e.g., "Features", "Tools")
 * - contentArr: Array of navigation items with icon, text, and route
 * 
 * Features:
 * - Active state highlighting for current page
 * - Fallback handling for incomplete routes
 * - Responsive design with hover effects
 */
export default function ContentBox({ heading, contentArr }) {
    // Styles for active navigation items - provides visual feedback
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
            {/* Section heading with fallback text */}
            <p className="content-heading">{heading ? heading : "Default Heading"}</p>

            <div className="content-content">
                {contentArr && contentArr.map((content, index) => {
                    // Handle placeholder items (features not yet implemented)
                    // Renders as non-clickable div with same visual style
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
                    
                    // Render functional navigation links with active state detection
                    // Uses React Router's NavLink for automatic active styling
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