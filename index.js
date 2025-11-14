const { adminAuth } = require("./auth.js");
const exp = require("express");
const app = exp();
const port = 3000;
var cors = require('cors')
//app.use( [ cors() , exp.json() ] );
app.use( exp.json() );
app.use(cors({
    origin: "http://localhost:3005",  // Cổng chạy Next.js
    credentials: true  // Cho phép gửi cookie từ client
}));

const mongoose = require('mongoose');
const conn = mongoose.createConnection('mongodb://127.0.0.1:27017/susan_2025');

app.get("/", (req, res) => {res.json("{'thongbao':'API NodeJS'}")});
//other path
app.get('/api/sp/:slug', async (req, res, next) => {  
    let slug = req.params.slug; 
    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);
    let sp = await SpModel.findOne({ slug: slug });
    if (sp===null) return res.status(400).json({'thongbao':'Sản phẩm không có'})
    sp.luot_xem = sp.luot_xem + 1
    sp.save();
    res.status(200).json(sp); 
});
app.get('/api/sp_moi', async function(req, res) {   
    let limit = Number( req.query.limit == undefined? 6: req.query.limit);     
    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);
    listsp = await SpModel.find({ an_hien: 1}) 
    .sort({'updated_at': -1})
    .limit(limit).exec();
    res.json(listsp);    
});
app.get('/api/sp_quan_tam', async function(req, res) {   
    let limit = Number( req.query.limit == undefined? 6: req.query.limit);     
    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('aa', SpSchema);
    
    listsp = await SpModel.find({ an_hien: 1}).sort({'luot_xem': -1}).limit(limit).exec();
    
    res.json(listsp);  
});
app.get('/api/sp_trong_loai/:slug', async function(req, res) {   
    let slug = req.params.slug;
    const LoaiSchema = require('./model/schemaLoai.js');
    const LoaiModel = await conn.model('loai', LoaiSchema);
    let loai = await LoaiModel.findOne({ slug: slug });

    if (!loai) return res.json({ 'thongbao': `Không có loại ${slug}` });

    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 6;
    let startRow = (page - 1) * limit;

    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);

    let total = await SpModel.countDocuments({ an_hien: 1, id_loai: loai.id });
    
    let listsp = await SpModel.find({ an_hien: 1, id_loai: loai.id })
        .sort({ 'updated_at': -1 })
        .skip(startRow)
        .limit(limit)
        .exec();
    res.json({ sp_arr: listsp, total });
});

app.get('/api/spmoi_trong_loai/:id_loai', async function(req, res) {   
    let id_loai = req.params.id_loai;
    if (isNaN(id_loai)) return res.json([]);
    let limit = req.query.limit || 6;
    if (isNaN(limit)) return res.json([]);

    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);
    listsp = await SpModel.find({ an_hien: 1, id_loai: id_loai})
    .sort({'updated_at': -1})
    .limit(limit)
    .exec();
    res.json(listsp);  
});
app.get('/api/loai', async function(req, res) { 
    const LoaiSchema = require('./model/schemaLoai.js');
    const LoaiModel = await conn.model('loai', LoaiSchema);
    listloai = await LoaiModel.find({ an_hien: 1})
    .sort({'thu_tu': 1})
    .exec();
    res.json(listloai);
});
app.get('/api/loai/:id', async function(req, res) { 
    let id = req.params.id; 
    if (isNaN(id)==true) return res.json({'thongbao':'Loại không tồn tại'});
    const LoaiSchema = require('./model/schemaLoai.js');
    const LoaiModel = await conn.model('loai', LoaiSchema);
    let loai = await LoaiModel.findOne({ id: id });
    res.json(loai);
});
app.get('/api/loai_slug/:slug', async function(req, res) { 
    let slug = req.params.slug; 
    const LoaiSchema = require('./model/schemaLoai.js');
    const LoaiModel = await conn.model('loai', LoaiSchema);
    let loai = await LoaiModel.findOne({ slug: slug });
    if (loai===null) return res.json({'thongbao':'Loại không tồn tại'});
    else res.json(loai);
});
app.get('/api/sp_lien_quan/:id/:limit', async function(req, res) {  
    let id  = Number(req.params.id);  //NaN nếu id là chữ
    let limit  = Number(req.params.limit);  //NaN nếu limit là chữ
    if (isNaN(id) === true || id <= 0 ) return res.json({'thongbao':'Sản phẩm không tồn tại'});  
    if (isNaN(limit) === true || limit <= 1) limit = 1; 
    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);
    let sp = await SpModel.findOne({ id: id });
    if (sp === null) return res.json({'thongbao':'Sản phẩm không có'})
    let id_loai = sp.id_loai;
    listsp = await SpModel.find({ an_hien: 1, id_loai: id_loai, id: { "$ne": id }})
    .sort({'updated_at': -1}).limit(limit).exec();
    res.json(listsp);
});
app.get('/api/tim_kiem', async function(req, res) {   
    let tukhoa = req.query.tukhoa == undefined? 'xxxyyyzzz': req.query.tukhoa;     
    let limit = Number( req.query.limit == undefined? 6: req.query.limit);     
    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);
    listsp = await SpModel.find({ an_hien: 1, ten_sp:{$regex: tukhoa, $options: 'i'} })
    .sort({'updated_at': -1})
    .limit(limit)
    .exec();
    res.json(listsp);
});
app.post("/api/binh_luan", async function(req, res){
    let {id_sp, id_user, ho_ten, noi_dung} = req.body;
    const BLSchema = require('./model/schemaBinhLuan.js');
    const BLModel = await conn.model('binh_luan', BLSchema);

    const doc  = await BLModel.find({}).select("id")
    .sort({"id" : -1}).limit(1).exec();
    let id_bl  = doc[0].id + 1;
    
    let bl = new BLModel({id_sp, id_user, ho_ten, noi_dung});
    bl.id = id_bl;
    bl.save();
    res.json({"thong_bao":"Đã thêm binh luận", bl});
})
app.get('/api/binh_luan/:id_sp', async function(req, res) {   
    let id_sp = req.params.id_sp;
    if (isNaN(id_sp)) return res.json([]);
    let limit = req.query.limit || 100;
    if (isNaN(limit)) return res.json([]);
    const BLSchema = require('./model/schemaBinhLuan.js');
    const BLModel = await conn.model('binh_luan', BLSchema);
    listBL = await BLModel.find({ an_hien: true, id_sp: id_sp})
    .sort({'updated_at': -1}).limit(limit).exec();
    res.json(listBL);  
});
app.post('/api/luu_don_hang/', async (req, res) => {
    let dh =  {
        id_user: Number(req.body.id_user),       
        ten_nguoi_nhan: req.body.ten_nguoi_nhan,
        dia_chi: req.body.dia_chi,
        email: req.body.email,
        dien_thoai: req.body.dien_thoai,
        trang_thai:0,
        thoi_diem_mua: new Date()
    };
    if (isNaN(dh.id_user)) 
        return res.status(401).json( {"thongbao":"id_user chưa có", "id":"-1"} );
    if (dh.ten_nguoi_nhan==undefined || dh.ten_nguoi_nhan=="") 
        return res.status(401).json( {"thongbao":"ten_nguoi_nhan chưa có", "id":"-1"} );
    if (dh.dia_chi==undefined || dh.dia_chi=="") 
        return res.status(401).json( {"thongbao":"dia_chi chưa có", "id":"-1"} );
    if (dh.email==undefined || dh.email=="") 
        return res.status(401).json( {"thongbao":"email chưa có", "id":"-1"} );
    if (dh.dien_thoai==undefined || dh.dien_thoai=="") 
        return res.status(401).json( {"thongbao":"dien_thoai chưa có", "id":"-1"} );

    const DHSchema = require('./model/schemaDonHang.js');
    const DHModel = await conn.model('don_hang', DHSchema);
    const doc  = await DHModel.find({}).select("id").sort({"id" : -1}).limit(1).exec();
    let id_dh  = doc[0].id + 1;
    dh.id = id_dh;

    DHModel.create(dh)
    .then( function(item){ res.json({ "thongbao": "Đã tạo đơn hàng", "dh" : item}) })
    .catch( function (err) { res.json({"thongbao":"Lỗi tạo đơn hàng", err })  });
 });
 app.post('/api/luu_1sp_trong_gio_hang/',  async (req, res) => {
    let dhct =  {
        id_dh: Number(req.body.id_dh), 
        id_sp: Number(req.body.id_sp),       
        gia: Number(req.body.gia),
        so_luong: req.body.so_luong,
        sku: req.body.sku
    };
    if (isNaN(dhct.id_dh)) return res.json( {"thongbao":"id_dh chưa có"} );
    if (isNaN(dhct.id_sp)) return res.json( {"thongbao":"id_sp chưa có"} );
    if (isNaN(dhct.gia) || dhct.gia<=0) return res.json( {"thongbao":"giá chưa có"} );
    if (isNaN(dhct.so_luong) || dhct.so_luong<=0) return res.json( {"thongbao":"số lượng đâu"} );

    const DHCTSchema = require('./model/schemaDonHangChiTiet.js');
    const DHCTModel = await conn.model('don_hang_chi_tiet', DHCTSchema);
    let ct = await new DHCTModel(dhct);
    
    ct.save();
    return res.json({'thongbao':'Đã chèn chi tiết dh' , 'ct': ct });  
});


//quản trị sản phẩm
app.post('/api/admin/sp', adminAuth, async function(req, res) {
    let sp =  {
        ten_sp: req.body.ten_sp,
        id_loai: req.body.id_loai,
        gia: req.body.gia || 0,
        hinh: req.body.hinh || "",
        sku: req.body.sku ||"",
        an_hien: req.body.an_hien || true,
        luot_xem: req.body.luot_xem || 0,
        tags: req.body.tags ||"",
    };
    if (sp.ten_sp == undefined) return res.json( {"thongbao":"ten_sp chưa có"}  );
    if (sp.id_loai == undefined) return res.json( {"thongbao":"id_loai chưa có"} );
    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);
    const doc  = await SpModel.find({}).select("id").sort({"id" : -1}).limit(1).exec();
    let id_sp  = doc[0].id + 1;
    sp.id = id_sp;
    console.log("sp=", sp);
    await SpModel.create(sp);
    return res.json({"thongbao":"Đã chèn 1 sp", "id": sp.id });
});
app.get('/api/admin/sp',adminAuth, async function(req, res) {   
    let page = Number( req.query.page == undefined? 1: req.query.page); 
    let limit = Number( req.query.limit == undefined? 3: req.query.limit);  
    let id_loai = Number( req.query.id_loai == undefined? -1: req.query.id_loai);  
    let startRow = (page-1)*limit;
    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);
    // listsp = await SpModel.find({})
    // .sort({'id': -1}).skip(startRow).limit(limit)
    // .exec();
    // const total  = await SpModel.countDocuments({});
    if ( id_loai > 0 ) {
        listsp = await SpModel.find({id_loai:id_loai})
        .sort({'id': -1}).skip(startRow).limit(limit).exec();
        total  = await SpModel.countDocuments({id_loai:id_loai});
    }
    else {
        listsp = await SpModel.find().sort({'id': -1}).skip(startRow).limit(limit).exec();
        total  = await SpModel.countDocuments({});
    }

    res.json({listsp, total});  
});
app.get('/api/admin/laycacloai', adminAuth, async function(req, res) { 
    const LoaiSchema = require('./model/schemaLoai.js');
    const LoaiModel = await conn.model('loai', LoaiSchema);
    listloai = await LoaiModel.find({}).select({"id":1, "ten_loai":1, "_id":0})
    .sort({'thu_tu': 1})
    .exec();
    res.json(listloai);
});
app.delete('/api/admin/sp/:id', adminAuth, async function(req, res, next) {  
    let id = req.params.id; 
    if (isNaN(id)==true) return res.json({'thongbao':'Sản phẩm không tồn tại'});
    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);
    await SpModel.deleteOne({ id: id });
    res.json({'thongbao':'Đã xóa sản phẩm'}); 
});
app.put('/api/admin/sp/:id', adminAuth, async function(req, res, next) {  
    let id = req.params.id; 
    if (isNaN(id)===true) return res.json({'thongbao':'Sản phẩm không tồn tại'});
    if (req.body.ten_sp===undefined) res.json({'thongbao':'Tên sản phẩm không có'});
    if (req.body.id_loai===undefined) res.json({'thongbao':'id_loai không có'});

    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);
    let sp = {
        id: id, 
        ten_sp: req.body.ten_sp,
        id_loai: req.body.id_loai,
        gia: req.body.gia,
        sku: req.body.sku,
        hinh: req.body.hinh, 
        an_hien: req.body.an_hien,
        luot_xem: req.body.luot_xem,
        tags: req.body.tags,
        updated_at: Date.now()
    }
    await SpModel.updateOne({ id: id }, sp );
    res.json({'thongbao':'Đã cập nhật sản phẩm'}); 
});
app.get('/api/admin/sp/:id',adminAuth,  async function(req, res, next) {  
    let id = req.params.id; 
    if (isNaN(id)==true) return res.json({'thongbao':'Sản phẩm không tồn tại'});
    const SpSchema = require('./model/schemaSP.js');
    const SpModel = await conn.model('san_pham', SpSchema);
    let sp = await SpModel.findOne({ id: id });
    if (sp==null) res.json({'thongbao':'Sản phẩm không có'})
    else res.json(sp); 
});
app.post('/api/admin/loai',adminAuth,  async function(req, res) {
    let loai =  {
        ten_loai: req.body.ten_loai,
        thu_tu: req.body.thu_tu,
        an_hien: req.body.an_hien
    };
    if (loai.ten_loai == undefined) return res.json( {"thongbao":"ten_loai chưa có"}  );

    const LoaiSchema = require('./model/schemaLoai.js');
    const LoaiModel = await conn.model('loai', LoaiSchema);
    const doc  = await LoaiModel.find({}).select("id")
    .sort({"id" : -1}).limit(1).exec();
    let id_loai  = doc[0].id + 1;
    loai.id = id_loai;
    await LoaiModel.create(loai);
    return res.json({"thongbao":"Đã chèn 1 loai id: " + loai.id });
});
app.get('/api/admin/loai', adminAuth, async function(req, res) {   
    let page = Number( req.query.page == undefined? 1: req.query.page); 
    let limit = Number( req.query.limit == undefined? 3: req.query.limit);   
    let startRow = (page-1)*limit;
    const LoaiSchema = require('./model/schemaLoai.js');
    const LoaiModel = await conn.model('loai', LoaiSchema);
    listloai = await LoaiModel.find({})
    .sort({'id': -1}).skip(startRow).limit(limit)
    .exec();
    const total = await LoaiModel.countDocuments({});
    res.json({listloai, total});  
});
app.delete('/api/admin/loai/:id', adminAuth, async function(req, res, next) {  
    let id = req.params.id; 
    if (isNaN(id)==true) return res.json({'thongbao':'Loại không tồn tại'});
    const LoaiSchema = require('./model/schemaLoai.js');
    const SpSchema = require('./model/schemaSP.js');
    const LoaiModel = await conn.model('loai', LoaiSchema);
    const SpModel = await conn.model('san_pham', SpSchema);
    const demSP  = await SpModel.countDocuments({id_loai: id});
    if (demSP > 0) return res.json({'thongbao':'Loại có chứa sp nên không xóa nhé'});
    await LoaiModel.deleteOne({ id: id });
    res.json({'thongbao':'Đã xóa loại'}); 
});
app.put('/api/admin/loai/:id', adminAuth, async function(req, res) {  
    let id = req.params.id; 
    if (isNaN(id)===true) return res.json({'thongbao':'Loại không tồn tại'});
    if (req.body.ten_loai===undefined) res.json({'thongbao':'Tên loại không có'});
    const LoaiSchema = require('./model/schemaLoai.js');
    const LoaiModel = await conn.model('loai', LoaiSchema);
    let loai = {
        id: id, 
        ten_loai: req.body.ten_loai,
        thu_tu: req.body.thu_tu,
        an_hien: req.body.an_hien,
        updated_at: Date.now()
    }
    await LoaiModel.updateOne( { id: id } , loai );
    res.json({'thongbao':'Đã cập nhật Loại'}); 
});
app.get('/api/admin/loai/:id', adminAuth, async function(req, res, next) {  
    let id = req.params.id; 
    if (isNaN(id)==true) return res.json({'thongbao':'Loại không tồn tại'});
    const LoaiSchema = require('./model/schemaLoai.js');
    const LoaiModel = await conn.model('loai', LoaiSchema);
    let loai = await LoaiModel.findOne({ id: id });
    if (loai===null) return res.json({'thongbao':'Loại không có'})
    res.json(loai); 
});



const jwt = require("node-jsonwebtoken");
const fs = require("fs");
const PRIVATE_KEY = fs.readFileSync("private-key.txt");
const maxAge = 1*60*60; //1 giờ - thời gian sống của token
app.post("/login", async function(req, res){
    const {email, pass} = req.body;
    const UserSchema = require('./model/schemaUser.js');
    const UserModel = await conn.model('users', UserSchema);
    let user = await UserModel.findOne( { email: email } );
    if (user===null) return res.json({"thongbao":"Email không có"})
    var bcrypt = require('bcryptjs');
    let ketqua = bcrypt.compareSync(pass, user.password);
    if (ketqua == false) return res.json({"thongbao":"Mật khẩu không đúng"})
    let payload = {id: user.id, ho_ten:user.ho_ten, email:user.email , role:user.role}
    const token = jwt.sign( payload,  PRIVATE_KEY, { expiresIn: maxAge }   );
    res.setHeader('Authorization', 'Bearer ' + token); //gửi thêm token trong header
    res.cookie("token", token, { 
         httpOnly: true,  //không cho js tương tác xóa cookie
        secure: false, 
        path: "/", maxAge: 3600000, //1 giờ
    });
    res.cookie("vai_tro", user.role, { 
        httpOnly: true, 
        secure: false, 
        path: "/", maxAge: 3600000, // 1 giờ
    });
    res.status(200).json( {token:token, expiresIn: maxAge, user:user} ) 
}) // app.post
app.post("/logout", (req, res) => {
    res.clearCookie("token", { path: "/" });
    res.clearCookie("vai_tro", { path: "/" });
    res.status(200).json({ message: "Đăng xuất thành công" });
});


const multer = require("multer");
const path = require("path");
// Cấu hình multer lưu file vào "uploads"
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, "uploads/"); // Lưu file vào thư mục "uploads"
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + path.extname(file.originalname)); // tên file
    },
});
const upload = multer({ storage });
app.use("/uploads", exp.static("uploads"));
app.post("/api/upload", upload.single("file"), (req, res) => {
    if (!req.file) return res.json({ thongbao: "Không có file" });
    const fileUrl = `http://localhost:3000/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
});

app.listen(port, () =>console.log(`Ung dung dang chay voi port ${port}`));
