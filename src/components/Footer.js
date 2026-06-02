import { Alert } from "react-bootstrap";

const Footer = () => {
    return (
        <Alert variant="info" className="mt-5 p-4 text-center shadow-sm">
            <h4>HỆ THỐNG QUẢN LÝ NHÀ HÀNG</h4>
            <p className="mb-0">
                &copy; 2026 - Bản quyền thuộc về HaryNguyen. All rights reserved.
            </p>
        </Alert>
    );
}

export default Footer;