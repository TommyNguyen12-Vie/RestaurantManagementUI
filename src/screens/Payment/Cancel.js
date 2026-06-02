import { Container, Button, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const Cancel = () => {
    const nav = useNavigate();

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: "70vh" }}>
            <Card className="text-center shadow p-5 border-0" style={{ maxWidth: "500px", borderRadius: "15px" }}>
                <Card.Body>
                    <div className="mb-4">
                        <i className="fa-solid fa-circle-xmark text-danger" style={{ fontSize: "80px" }}></i>
                    </div>
                    <Card.Title className="fs-2 text-danger fw-bold mb-3">Thanh toán bị hủy!</Card.Title>
                    <Card.Text className="text-muted mb-4 fs-5">
                        Bạn đã hủy quá trình thanh toán hoặc có lỗi xảy ra. Vui lòng kiểm tra lại giỏ hàng và thử lại.
                    </Card.Text>
                    <div className="d-flex justify-content-center gap-3">
                        <Button variant="secondary" size="lg" className="px-4 rounded-pill" onClick={() => nav("/")}>
                            Về trang chủ
                        </Button>
                        <Button variant="danger" size="lg" className="px-4 rounded-pill" onClick={() => nav("/orders")}>
                            Thử thanh toán lại
                        </Button>
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default Cancel;
