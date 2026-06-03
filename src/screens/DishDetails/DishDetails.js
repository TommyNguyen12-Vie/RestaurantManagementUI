import { useEffect, useState, useContext } from "react";
import { useParams, useLocation, Navigate, useNavigate } from "react-router-dom";
import { Alert, Button, Col, Container, Form, Image, Row, Spinner, ListGroup } from "react-bootstrap";
import Apis, { authApis, endpoints } from "../../configs/Apis";
import { MyCartContext, MyUserContext } from "../../configs/Contexts";
import moment from "moment";
import 'moment/locale/vi';

const DishDetails = () => {
    const { id } = useParams();
    const location = useLocation();
    const nav = useNavigate();
    const [dish, setDish] = useState(location.state?.dish || null);
    const [dishDetails, setDishDetails] = useState([]);
    const [comments, setComments] = useState([]);
    const [commentContent, setCommentContent] = useState("");
    const [rating, setRating] = useState(5);
    const user = useContext(MyUserContext);
    const { cartDispatch } = useContext(MyCartContext);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadDishDetails = async () => {
            if (!dish) return;
            try {
                let cmtRes = await Apis.get(endpoints['interactions'](id));
                setComments(cmtRes.data);
            } catch (ex) {
                console.error(ex);
            }

            try {
                let detailsRes = await authApis().get(endpoints['dish-details-get'](id));
                setDishDetails(detailsRes.data);
            } catch (ex) {
                console.error("Không thể lấy chi tiết nguyên liệu", ex);
            }
        }
        
        loadDishDetails();
    }, [id, dish]);

    const addToCart = () => {
        if (!user) {
            alert("Vui lòng đăng nhập để thêm vào giỏ hàng!");
            return;
        }
        cartDispatch({
            type: "ADD_TO_CART",
            payload: dish
        });
        alert("Đã thêm món vào giỏ hàng!");
    }

    const addComment = async (e) => {
        e.preventDefault();
        if (!user) {
            alert("Vui lòng đăng nhập để bình luận!");
            return;
        }
        if (!commentContent || commentContent.trim() === "") {
            alert("Vui lòng nhập nội dung bình luận!");
            return;
        }

        setLoading(true);
        try {
            let res = await authApis().post(endpoints['secure-interactions'](id), {
                "content": commentContent,
                "rating": parseInt(rating)
            });
            if (res.status === 201 || res.status === 200) {
                setComments([res.data, ...comments]);
                setCommentContent("");
                setRating(5);
            }
        } catch (ex) {
            console.error(ex);
            let errorMsg = "Đăng bình luận thất bại! Kiểm tra lại nội dung.";
            if (ex.response && ex.response.data) {
                if (typeof ex.response.data === 'string') {
                    errorMsg = ex.response.data;
                } else if (ex.response.data.message) {
                    errorMsg = ex.response.data.message;
                } else {
                    errorMsg = JSON.stringify(ex.response.data);
                }
            }
            alert(errorMsg);
        } finally {
            setLoading(false);
        }
    }

    if (dish === null)
        return <Navigate to="/" />;

    return (
        <Container className="mt-4 mb-5">
            <h2 className="text-info text-center mb-4">CHI TIẾT MÓN ĂN</h2>
            
            <Row className="mb-5">
                <Col md={5}>
                    <Image src={dish.image} alt={dish.name} fluid rounded className="shadow-sm w-100" style={{maxHeight: '400px', objectFit: 'cover'}} />
                </Col>
                <Col md={7}>
                    <h3 className="text-primary">{dish.name}</h3>
                    <h4 className="text-danger fw-bold">{dish.price ? dish.price.toLocaleString("vi-VN") : 0} VNĐ</h4>
                    <p className="text-muted"><i className="fa fa-clock-o"></i> Thời gian chuẩn bị: {dish.prepareTime} phút</p>
                    <hr />
                    <p>{dish.description || "Chưa có mô tả chi tiết cho món ăn này."}</p>
                    
                    {dishDetails.length > 0 && (
                        <div className="mt-4">
                            <h5 className="text-secondary">Nguyên liệu gồm có:</h5>
                            <div className="d-flex flex-wrap gap-2 mt-2">
                                {dishDetails.map(detail => (
                                    <span key={detail.id} className="badge bg-light text-dark border border-secondary p-2">
                                        {detail.ingredientId.name} ({detail.quantity} {detail.ingredientId.unit})
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    <div className="mt-4 d-flex gap-3">
                        <Button variant="success" size="lg" onClick={addToCart}>
                            <i className="fa fa-shopping-cart"></i> Thêm vào giỏ
                        </Button>
                    </div>
                </Col>
            </Row>

            <Row>
                <Col md={12}>
                    <h4 className="mb-3">Bình luận & Đánh giá</h4>
                    {user === null ? (
                        <Alert variant="warning">
                            Vui lòng <Button onClick={() => nav(`/login?next=/dish-details/${dish.id}`)}>đăng nhập</Button> để bình luận!
                        </Alert>
                    ) : (
                        <div className="mt-1 mb-1 d-flex gap-2">
                            <Form.Select 
                                style={{ width: 'auto' }}
                                value={rating}
                                onChange={e => setRating(e.target.value)}
                            >
                                <option value={5}>⭐⭐⭐⭐⭐ (5)</option>
                                <option value={4}>⭐⭐⭐⭐ (4)</option>
                                <option value={3}>⭐⭐⭐ (3)</option>
                                <option value={2}>⭐⭐ (2)</option>
                                <option value={1}>⭐ (1)</option>
                            </Form.Select>
                            <Form.Control 
                                type="text" 
                                value={commentContent} 
                                onChange={e => setCommentContent(e.target.value)} 
                                placeholder="Nội dung bình luận..."
                            />
                            <Button onClick={addComment} disabled={loading} style={{ whiteSpace: 'nowrap' }}>
                                {loading ? "Đang gửi..." : "Thêm bình luận"}
                            </Button>
                        </div>
                    )}

                    <ListGroup className="mt-3">
                        {comments.length === 0 ? <p className="text-muted">Chưa có bình luận nào.</p> : comments.map(c => (
                            <ListGroup.Item key={c.id}>
                                <Row>
                                    <Col md={1} xs={2}>
                                        <Image src={c.userId?.avatar || "https://res.cloudinary.com/db1b6jup3/image/upload/v1714876935/default-avatar_ozpt11.png"} fluid roundedCircle />
                                    </Col>
                                    <Col md={11} xs={10}>
                                        <h6 className="mb-1 text-primary">
                                            {c.userId?.username || "Khách hàng"} 
                                            <span className="text-warning ms-2">{"⭐".repeat(c.rating || 5)}</span>
                                        </h6>
                                        <p className="mb-1">{c.content}</p>
                                        <p className="mb-0 text-muted"><small><em>{moment(c.createdDate).fromNow()}</em></small></p>
                                    </Col>
                                </Row>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                </Col>
            </Row>
        </Container>
    );
}

export default DishDetails;
