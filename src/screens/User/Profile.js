import { useContext, useEffect, useState } from "react";
import { Alert, Button, Container, Form, Row, Col, Image, Spinner } from "react-bootstrap";
import { authApis, endpoints } from "../../configs/Apis";
import { MyUserContext, MyDispatchContext } from "../../configs/Contexts";
import { Navigate } from "react-router-dom";
import cookies from "react-cookies";

const Profile = () => {
    const user = useContext(MyUserContext);
    const dispatch = useContext(MyDispatchContext);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [msg, setMsg] = useState(null);

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [avatar, setAvatar] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);

    useEffect(() => {
        const loadProfile = async () => {
            if (user) {
                try {
                    let res = await authApis().get(endpoints['profile']);
                    setProfile(res.data);
                    setFirstName(res.data.firstName || "");
                    setLastName(res.data.lastName || "");
                    setEmail(res.data.email || "");
                    setPhone(res.data.phone || "");
                } catch (ex) {
                    console.error("Lỗi tải thông tin cá nhân", ex);
                } finally {
                    setLoading(false);
                }
            }
        };
        loadProfile();
    }, [user]);

    if (user === null) {
        return <Navigate to="/login" />
    }

    if (loading) {
        return <div className="text-center mt-5"><Spinner animation="border" variant="info" /></div>;
    }

    const updateProfile = async (e) => {
        e.preventDefault();
        setUpdating(true);
        setMsg(null);

        try {
            let form = new FormData();
            form.append("firstName", firstName);
            form.append("lastName", lastName);
            form.append("email", email);
            form.append("phone", phone);
            
            if (password) {
                form.append("password", password);
            }
            
            if (avatar) {
                form.append("file", avatar);
            }
            
            let res = await authApis().patch(endpoints['update-user'](profile.id), form);
            
            if (res.status === 200 || res.status === 201) {
                setMsg("Cập nhật thông tin thành công!");
                setPassword("");
                
                let updatedRes = await authApis().get(endpoints['profile']);
                let freshProfile = updatedRes.data;

                setProfile(freshProfile);
                setAvatarPreview(null);
                
                dispatch({
                    type: "login",
                    payload: freshProfile
                });
                cookies.save("user", freshProfile);
            }
        } catch (ex) {
            console.error(ex);
            setMsg("Có lỗi xảy ra khi cập nhật!");
        } finally {
            setUpdating(false);
        }
    }

    return (
        <Container className="mt-5 mb-5" style={{ maxWidth: '700px' }}>
            <h2 className="text-center text-info mb-4">THÔNG TIN CÁ NHÂN</h2>

            {msg && <Alert variant={msg.includes("thành công") ? "success" : "danger"}>{msg}</Alert>}

            <Row className="shadow p-4 rounded bg-white">
                <Col md={4} className="text-center mb-4">
                    <Image 
                        src={avatarPreview || profile?.avatar || "https://res.cloudinary.com/dxxwcby8l/image/upload/v1688179242/hys-avatar_j5mhnv.jpg"} 
                        roundedCircle fluid 
                        style={{ width: '150px', height: '150px', objectFit: 'cover' }} 
                    />
                    <h5 className="mt-3 text-primary">@{profile?.username}</h5>
                    <p className="text-muted">{profile?.userRole === "ROLE_CHEF" ? "👨‍🍳 Đầu Bếp" : "🧑 Khách Hàng"}</p>
                    
                    <Form.Group className="mt-3">
                        <Form.Label className="btn btn-outline-info btn-sm">
                            Đổi ảnh đại diện
                            <Form.Control 
                                type="file" 
                                accept="image/*" 
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                    if (e.target.files.length > 0) {
                                        setAvatar(e.target.files[0]);
                                        setAvatarPreview(URL.createObjectURL(e.target.files[0]));
                                    }
                                }}
                            />
                        </Form.Label>
                    </Form.Group>
                </Col>
                
                <Col md={8}>
                    <Form onSubmit={updateProfile}>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Họ</Form.Label>
                                    <Form.Control type="text" value={lastName} onChange={e => setLastName(e.target.value)} required />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Tên</Form.Label>
                                    <Form.Control type="text" value={firstName} onChange={e => setFirstName(e.target.value)} required />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                        </Form.Group>

                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-4">
                                    <Form.Label>Số điện thoại</Form.Label>
                                    <Form.Control type="text" value={phone} onChange={e => setPhone(e.target.value)} />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-4">
                                    <Form.Label>Mật khẩu mới (Để trống nếu không đổi)</Form.Label>
                                    <Form.Control 
                                        type="password" 
                                        placeholder="Nhập mật khẩu mới" 
                                        value={password} 
                                        onChange={e => setPassword(e.target.value)} 
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Button variant="info" type="submit" disabled={updating} className="w-100">
                            {updating ? "Đang lưu..." : "Lưu Thay Đổi"}
                        </Button>
                    </Form>
                </Col>
            </Row>
        </Container>
    );
}

export default Profile;
