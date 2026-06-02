import { Container, Button, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const Success = () => {
    const nav = useNavigate();

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: "70vh" }}>
            <Card className="text-center shadow p-5 border-0" style={{ maxWidth: "500px", borderRadius: "15px" }}>
                <Card.Body>
                    <div className="mb-4">
                        <i className="fa-solid fa-circle-check text-success" style={{ fontSize: "80px" }}></i>
                    </div>
                    <Card.Title className="fs-2 text-success fw-bold mb-3">Thanh toán thành công!</Card.Title>
                    <Card.Text className="text-muted mb-4 fs-5">
                        Cảm ơn bạn đã sử dụng dịch vụ. Đơn hàng của bạn đã được thanh toán và đang được xử lý.
                    </Card.Text>
                    <Button variant="info" size="lg" className="text-white px-5 rounded-pill" onClick={() => nav("/orders")}>
                        Quay lại lịch sử đơn hàng
                    </Button>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default Success;
