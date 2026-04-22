-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: localhost    Database: kof_cinema_db
-- ------------------------------------------------------
-- Server version	8.0.45

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `created_at` datetime(6) DEFAULT NULL,
  `customer_email` varchar(255) DEFAULT NULL,
  `customer_name` varchar(255) DEFAULT NULL,
  `customer_phone` varchar(255) DEFAULT NULL,
  `payment_method` varchar(255) DEFAULT NULL,
  `total_price` int DEFAULT NULL,
  `voucher_code` varchar(255) DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKeyog2oic85xg7hsu2je2lx3s6` (`user_id`),
  CONSTRAINT `FKeyog2oic85xg7hsu2je2lx3s6` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,'2026-04-06 08:39:54.842439','thotruongtran206@gmail.com','Trường Thọ','0987934138','vnpay',275000,NULL,1);
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cinemas`
--

DROP TABLE IF EXISTS `cinemas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cinemas` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `address` varchar(255) DEFAULT NULL,
  `city` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cinemas`
--

LOCK TABLES `cinemas` WRITE;
/*!40000 ALTER TABLE `cinemas` DISABLE KEYS */;
INSERT INTO `cinemas` VALUES (1,'Tầng 5, The Matrix One, Nam Từ Liêm, HN','Hà Nội','KOF Cinema Mỹ Đình'),(2,'123 Cầu Giấy, HN','Hà Nội','KOF Cinema Cầu Giấy'),(3,'Vincom Ngô Quyền, Đà Nẵng','Đà Nẵng','KOF Cinema Đà Nẵng'),(4,'Bitexco Financial Tower, Q1, HCM','TP. Hồ Chí Minh','KOF Cinema Quận 1'),(5,'Pico Plaza, Gò Vấp, HCM','TP. Hồ Chí Minh','KOF Cinema Gò Vấp');
/*!40000 ALTER TABLE `cinemas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movies`
--

DROP TABLE IF EXISTS `movies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movies` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `age_rating` varchar(255) DEFAULT NULL,
  `description` text,
  `duration` int DEFAULT NULL,
  `genre` varchar(255) DEFAULT NULL,
  `is_hot` bit(1) DEFAULT NULL,
  `language` varchar(255) DEFAULT NULL,
  `poster_url` varchar(255) DEFAULT NULL,
  `status` enum('COMING_SOON','NOW_SHOWING') DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `trailer_url` varchar(255) DEFAULT NULL,
  `director` varchar(255) DEFAULT NULL,
  `actors` text,
  `release_date` date DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movies`
--

LOCK TABLES `movies` WRITE;
/*!40000 ALTER TABLE `movies` DISABLE KEYS */;
INSERT INTO `movies` VALUES (1,'T16','Năm 1995, khi đang đứng trước một quyết định quan trọng của cuộc đời, Ân bất ngờ bị kéo trở lại quá khứ bởi những bức thư tình chưa từng trao tay. Hành trình tìm gặp Thiên - mối tình đầu từng khắc sâu trong tim - đưa cô về lại thôn xóm Trà Mây năm xưa. \'Hẹn Em Ngày Nhật Thực\' là câu chuyện tình yêu đầy cảm xúc về những điều chưa nói, về tình yêu vĩnh cửu và câu hỏi day dứt: nếu còn cơ hội, ta có dám tin vào trái tim mình một lần nữa?',118,'Tâm lý, Gia đình',_binary '','Tiếng Việt','nhat-thuc.jpg','NOW_SHOWING','HẸN EM NGÀY NHẬT THỰC','https://youtu.be/8fRszUyt_YQ?si=3u5CUyQ_PcA9H0DI','Lê Thiện Viễn','Đoàn Thiên Ân, Khương Lê, NSND Lê Khanh, Huỳnh Phương, Nguyên Thảo, NSND Kim Xuân, Thanh Sơn, Hứa Vĩ Văn, Lâm Vỹ Dạ, Hứa Minh Đạt.','2026-03-30'),(2,'T18','Quỷ Nhập Tràng 2 là tiền truyện của nhân vật Minh Như, trở về xưởng nhuộm gia đình sau nhiều năm bị xua đuổi. Tại đây, cô phải đối mặt với những hiện tượng ma quái cùng sự thật tàn khốc về cái chết của mẹ và giao ước đẫm máu năm xưa. Ác giả ác báo, liệu Minh Như có thoát khỏi vòng vây của quỷ dữ?',127,'Kinh dị, Hồi hộp',_binary '','Tiếng Việt','quy-nhap-trang-2.jpg','NOW_SHOWING','QUỶ NHẬP TRÀNG 2','https://youtu.be/zO18gS2BDfw?si=6St60ynH9mWvVSbQ','Pom Nguyễn','Khả Như, Quang Tuấn, Doãn Quốc Đam, Ngọc Hương...','2026-03-13'),(3,'T13','Hai lễ cưới, một sang trọng xa hoa, một đạm bạc dân dã, đáng lý sẽ được tổ chức đối diện nhau. Rắc rối bắt đầu khi đội ngũ tổ chức của hai lễ cưới phát hiện ra danh sách khách mời của hai bên là giống nhau.',113,'Gia đình, Hài hước',_binary '','Tiếng Việt','song-hy-lam-nguy.jpg','NOW_SHOWING','SONG HỶ LÂM NGUY','https://youtu.be/tqaPZSVHff4?si=EjlDfS03Q-87cvb7','Vũ Hà','Dustin Nguyễn, Misthy, Trung Anh, Đinh Y Nhung, Jun Vũ, Hoàng Phi, Hynee, Khoai Vũ','2026-04-03'),(4,'T13','Một em bé được sinh ra trong nhà tù dành cho phụ nữ và được chăm sóc bởi những tù nhân có quá khứ đau thương. Khi đứa trẻ bị ốm, họ lập một dàn hợp xướng để tặng cho em món quà cuối cùng. Bộ phim kết hợp sự ấm áp, âm nhạc và sự chuộc tội.',135,'Tâm lý, Âm Nhạc',_binary '\0','Tiếng Quan Thoại','anh-duong-cua-me.png','COMING_SOON','ÁNH DƯƠNG CỦA MẸ','https://youtu.be/wrwwsW9gNEQ?si=2x-OHVHYvxVWswBE','Gavin Lin','Judy Ongg, CHEN Yi-Han, SUN Shu-May, Amber An, CHUNG Hsin-Ling','2026-04-03'),(5,'T13','Đếm Ngày Xa Mẹ xoay quanh cặp mẹ con Eun-sil và Ha-min. Mỗi lần ăn một món do mẹ nấu, Ha-min lại nhìn thấy một con số khó lý giải. Sau mỗi bữa ăn, con số ấy giảm đi một đơn vị. Ha-min sớm nhận ra một sự thật kinh hoàng: khi con số chạm về 0, mẹ anh sẽ qua đời. Liệu thời gian để Hamin ở bên mẹ còn được bao lâu nữa?',109,'Gia đình',_binary '\0','Tiếng Hàn','dem-ngay-xa-me.jpg','NOW_SHOWING','ĐẾM NGÀY XA MẸ','https://youtu.be/Dp-3zxsfWbw?si=oPC9fT5caXX8x3vw','Kim Tae-yong','Choi Woo-shik, Jang Hye-jin, Gong Seung-yeon','2026-03-20'),(6,'T16','Tài bất ngờ rơi vào vòng xoáy nguy hiểm vì một khoản nợ tiền khổng lồ. Bị dồn vào đường cùng, Tài buộc phải dấn thân vào những lựa chọn sai lầm khiến gia đình trở thành mục tiêu bị đe dọa. Đằng sau những hành động liều lĩnh ấy là nỗi ám ảnh về người mẹ mà Tài luôn muốn bảo vệ và bù đắp bằng mọi giá. Khi ranh giới giữa đúng và sai ngày càng mong manh, Tài phải đối mặt với câu hỏi lớn nhất của đời mình: liệu lòng hiếu thảo có đủ để biện minh cho con đường anh đang đi.',101,'Tâm lý, Gia đình, Hành động',_binary '\0','Tiếng Việt','tai.jpg','NOW_SHOWING','TÀI','https://youtu.be/HyaRaYwgQ-A?si=y20GbZpLVt6DPTlL','Mai Tài Phến','Mai Tài Phến, Mỹ Tâm, NSƯT Hạnh Thuý, Hồng Ánh, Long Đẹp Trai, Vinh Râu, Trần Kim Hải, Sỹ Toàn, Quang Trung, Huỳnh Thi, Ray Nguyễn,...','2026-03-06'),(7,'P','Phim hoạt hình Super Mario Galaxy Movie dựa trên thế giới của Super Mario Bros và tiếp nối thành công của The Super Mario Bros. Movie, bộ phim ra mắt năm 2023 đã thu về hơn 1,3 tỷ đô la trên toàn thế giới. Cả hai bộ phim năm 2023 và Super Mario Galaxy Movie đều do Chris Meledandri của Illumination và Shigeru Miyamoto của Nintendo sản xuất.',99,'Hoạt hình, Hành động',_binary '\0','Tiếng Anh','super-mario.jpg','NOW_SHOWING','PHIM SUPER MARIO THIÊN HÀ','https://youtu.be/sKGBkP3kNvM?si=mJLI_L6dXxB2LMaw','Aaron Horvath, Michael Jelenic','Chris Pratt, Anya Taylor-Joy, Charlie Day, Jack Black, Keegan-Michael Key, Benny Safdie, Kevin Michael Richardson và Brie Larson.','2026-04-01'),(8,'T16','Lấy mốc năm 1457 dưới triều đại Joseon, Dưới Bóng Điện Hạ khắc họa số phận nghiệt ngã của vua Danjong - vị quân vương thứ sáu của triều đại (Park Ji-hoon thủ vai). Lên ngôi khi tuổi đời còn non trẻ, Danjong nhanh chóng trở thành quân cờ trong vòng xoáy quyền lực tàn khốc. Bị chính người chú lật đổ, phế truất và đày đến vùng Cheongnyeongpo heo hút, cuộc đời của vị vua trẻ rẽ sang một ngã rẽ đầy u uất. Tại chốn lưu đày, ông gặp trưởng làng Eom Heung Do (Yoo Hai-jin thủ vai) - người đã chủ động biến ngôi làng nghèo thành nơi giam giữ nhà vua, đổi lại hy vọng cứu vãn sinh kế cho dân làng. Từ hai thân phận tưởng chừng đối lập, một cựu đế vương và một thường dân, bộ phim dần hé mở mối liên kết lặng lẽ nhưng sâu sắc - nơi lòng trung thành, sự che chở âm thầm và những phận người nhỏ bé cùng trôi dạt giữa cơn sóng lớn của lịch sử.',117,'Lịch sử, Tâm lý',_binary '\0','Tiếng Hàn','duoi-bong-dien-ha.jpg','COMING_SOON','DƯỚI BÓNG ĐIỆN HẠ','https://youtu.be/aPsEOR-WK6U?si=wRkq1Dl0G2N8dnv5','Chang Hang-jun','Yoo Hai-jin, Park Ji-hoon, Yoo Ji-tae, Jeon Mi-do','2026-04-10'),(9,'T18','Khi ngôi nhà mới được xây trên mảnh đất của thần linh, gia đình Joi đã phải lập tức đối mặt với cơn thịnh nộ của Phi Ta Khon (Quỷ Đội Lốt Người). Để giải cứu chính mình và em gái khỏi lời nguyền nghiệt ngã, Joi quyết tâm lật mở sự thật. Thế nhưng, đằng sau chiếc mặt nạ quỷ lại là một bí mật đen tối mà cậu không bao giờ ngờ tới.',99,'Kinh dị',_binary '\0','Tiếng Anh','ta-khon.png','COMING_SOON','TA KHON: QUỶ ĐỘI LỐT NGƯỜI','https://youtu.be/LppmpUy4nfQ?si=wGg-NvCNqDC7x8hc','Puwadon Naosopa','Mos Panuwat Sopradit, Diana Flipo, Bank Mondop Heamtan, Ploypaphas Fonkaewsiwaporn, Thiti Srinual','2026-04-10'),(10,'T16','Câu chuyện phim theo chân Hùng (Thái Hòa) - người cha đơn thân kiêm tài xế taxi và đồng nghiệp hãng xe là Tuấn (Võ Tấn Phát) bị cuốn vào một phi vụ lừa đảo từ thiện tiền tỉ trong khi sinh mạng cô con gái nhỏ của anh đang nằm gọn trong tay tử thần.',120,'Tâm lý, Gia đình',_binary '','Tiếng Việt','anh-hung.jpg','COMING_SOON','ANH HÙNG','https://youtu.be/9fgmlmYme18?si=wAlN5wOqExwKR8mB','Võ Thạch Thảo','Thái Hoà, Võ Tấn Phát, Đoàn Thế Vinh, Phương Thanh, Hồng Ánh, NSƯT Lê Thiện, Hoàng Minh Triết, Gia Tuệ...','2026-04-24'),(11,'T18','Đại Tiệc Trăng Máu 8 theo chân một vị đạo diễn hay bị coi thường (Vân Sơn đóng) trong dự án thử thách nhất đời ông: thực hiện một bộ phim dài 35 phút chỉ với một cú máy. Hàng loạt tình huống dở khóc dở cười xảy ra khi các diễn viên liên tục gây chuyện \"khó đỡ\". Thế nhưng, việc hoàn thành tác phẩm là cơ hội cuối cùng để ông giành lại sự tôn trọng từ cô con gái đam mê nghệ thuật.',120,'Kinh dị, Hài hước',_binary '','Tiếng Việt','dai-tiec-trang-mau-8.jpg','COMING_SOON','ĐẠI TIỆC TRĂNG MÁU 8','https://youtu.be/nNaAawAEW9I?si=Dp0gYD1LehhSlVMq','Phan Gia Nhật Linh','Vân Sơn, Lê Khánh, Miu Lê, Liên Bỉnh Phát, Quốc Khánh, Quỳnh Lý, Lâm Thanh Mỹ, Quang Minh, Hứa Vĩ Văn, Hồng Ánh, NSƯT Đức Khuê, Charlie Nguyễn...','2026-04-24'),(12,'T18','Câu chuyện tình hoàn hảo của Emma (Zendaya) và Charlie (Robert Pattinson) bỗng vỡ vụn ngay trước thềm đám cưới. Một biến cố đen tối đột ngột ập đến bóc trần những dối trá kinh hoàng, đẩy cả hai vào mê cung của sự hoang mang và nghi kỵ. Khi sự thật được phơi bày, ranh giới giữa người \"bạn đời\" lý tưởng và một \"kẻ xa lạ\" đáng sợ trở nên mỏng manh hơn bao giờ hết.',120,'Lãng mạn, Hài hước',_binary '\0','Tiếng Anh','cu-soc.jpg','COMING_SOON','CÚ SỐC','https://youtu.be/7btv5ZqHh7g?si=LMFM_nORIKMnM1ev','Kristoffer Borgli','Zendaya, Robert Pattinson, Alana Haim, Mamoudou Athie, Hailey Gates,...','2026-04-10'),(13,'T16','Khi một vụ lừa đảo qua điện thoại bất ngờ ập đến, Đăng Thức tưởng chừng nắm trong tay cuộc sống ổn định bỗng bị cuốn vào vòng xoáy nguy hiểm giữa tiền bạc, tình thân và niềm tin — nơi mỗi lựa chọn không chỉ đánh đổi bằng tiền, mà còn bằng chính những người anh yêu thương.',113,'Giật gân, Tâm lý',_binary '\0','Tiếng Việt','bay-tien.jpg','COMING_SOON','BẪY TIỀN','https://youtu.be/hmcD4eg8Do8?si=lWVte0Xi25jfDGZl','Oscar Dương','Liên Bỉnh Phát, Tam Triều Dâng, Kiều Oanh, Lê Hải, Mai Cát Vi và một số diễn viên khác','2026-04-10'),(14,'P','Câu chuyện xoay quanh Mabel, nữ sinh đại học 19 tuổi với tình yêu mãnh liệt dành cho động vật, đã nắm bắt cơ hội sử dụng công nghệ cho phép ý thức nhảy vào một chú hải ly rô-bốt...',105,'Hoạt hình, Phiêu lưu',_binary '','Tiếng Việt','cu-nhay-ky-dieu.png','NOW_SHOWING','Hoppers: Cú Nhảy Kỳ Diệu','https://youtu.be/mRSpJwMp6LM?si=ny58NAQObp5mI-IJ','Daniel Chong','Đang cập nhật','2026-03-13');
/*!40000 ALTER TABLE `movies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `point_history`
--

DROP TABLE IF EXISTS `point_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `point_history` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `content` varchar(255) DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `points` int DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `point_history`
--

LOCK TABLES `point_history` WRITE;
/*!40000 ALTER TABLE `point_history` DISABLE KEYS */;
INSERT INTO `point_history` VALUES (1,'Tích điểm mua vé xem phim','2026-04-06 08:39:54.951989',275,1);
/*!40000 ALTER TABLE `point_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rooms`
--

DROP TABLE IF EXISTS `rooms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rooms` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `total_seats` int DEFAULT NULL,
  `cinema_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKjp9bjtvlojbw581bpq23cpw4j` (`cinema_id`),
  CONSTRAINT `FKjp9bjtvlojbw581bpq23cpw4j` FOREIGN KEY (`cinema_id`) REFERENCES `cinemas` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rooms`
--

LOCK TABLES `rooms` WRITE;
/*!40000 ALTER TABLE `rooms` DISABLE KEYS */;
INSERT INTO `rooms` VALUES (1,'Phòng 1 (Standard)',120,1),(2,'Phòng 2 (VIP)',80,1),(3,'Phòng 1 (Standard)',100,2),(4,'Phòng IMAX',150,2),(5,'Phòng 1 (Standard)',120,3),(6,'Phòng 2 (3D)',100,3),(7,'Phòng 1 (Standard)',140,4),(8,'Phòng Sweetbox',60,4),(9,'Phòng 1 (Standard)',100,5),(10,'Phòng 2 (VIP)',80,5);
/*!40000 ALTER TABLE `rooms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seats`
--

DROP TABLE IF EXISTS `seats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seats` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `price` int DEFAULT NULL,
  `room_id` bigint DEFAULT NULL,
  `seat_name` varchar(255) DEFAULT NULL,
  `seat_type` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=122 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seats`
--

LOCK TABLES `seats` WRITE;
/*!40000 ALTER TABLE `seats` DISABLE KEYS */;
INSERT INTO `seats` VALUES (1,65000,1,'A1','NORMAL'),(2,65000,1,'A2','NORMAL'),(3,65000,1,'A3','NORMAL'),(4,65000,1,'A4','NORMAL'),(5,65000,1,'A5','NORMAL'),(6,65000,1,'A6','NORMAL'),(7,65000,1,'A7','NORMAL'),(8,65000,1,'A8','NORMAL'),(9,65000,1,'A9','NORMAL'),(10,65000,1,'A10','NORMAL'),(11,65000,1,'A11','NORMAL'),(12,65000,1,'A12','NORMAL'),(13,65000,1,'B1','NORMAL'),(14,65000,1,'B2','NORMAL'),(15,65000,1,'B3','NORMAL'),(16,65000,1,'B4','NORMAL'),(17,65000,1,'B5','NORMAL'),(18,65000,1,'B6','NORMAL'),(19,65000,1,'B7','NORMAL'),(20,65000,1,'B8','NORMAL'),(21,65000,1,'B9','NORMAL'),(22,65000,1,'B10','NORMAL'),(23,65000,1,'B11','NORMAL'),(24,65000,1,'B12','NORMAL'),(25,65000,1,'C1','NORMAL'),(26,65000,1,'C2','NORMAL'),(27,65000,1,'C3','NORMAL'),(28,65000,1,'C4','NORMAL'),(29,65000,1,'C5','NORMAL'),(30,65000,1,'C6','NORMAL'),(31,65000,1,'C7','NORMAL'),(32,65000,1,'C8','NORMAL'),(33,65000,1,'C9','NORMAL'),(34,65000,1,'C10','NORMAL'),(35,65000,1,'C11','NORMAL'),(36,65000,1,'C12','NORMAL'),(37,65000,1,'D1','NORMAL'),(38,65000,1,'D2','NORMAL'),(39,65000,1,'D3','NORMAL'),(40,65000,1,'D4','NORMAL'),(41,65000,1,'D5','NORMAL'),(42,65000,1,'D6','NORMAL'),(43,65000,1,'D7','NORMAL'),(44,65000,1,'D8','NORMAL'),(45,65000,1,'D9','NORMAL'),(46,65000,1,'D10','NORMAL'),(47,65000,1,'D11','NORMAL'),(48,65000,1,'D12','NORMAL'),(49,65000,1,'E1','NORMAL'),(50,65000,1,'E2','NORMAL'),(51,65000,1,'E3','NORMAL'),(52,65000,1,'E4','NORMAL'),(53,65000,1,'E5','NORMAL'),(54,65000,1,'E6','NORMAL'),(55,65000,1,'E7','NORMAL'),(56,65000,1,'E8','NORMAL'),(57,65000,1,'E9','NORMAL'),(58,65000,1,'E10','NORMAL'),(59,65000,1,'E11','NORMAL'),(60,65000,1,'E12','NORMAL'),(61,85000,1,'F1','VIP'),(62,85000,1,'F2','VIP'),(63,85000,1,'F3','VIP'),(64,85000,1,'F4','VIP'),(65,85000,1,'F5','VIP'),(66,85000,1,'F6','VIP'),(67,85000,1,'F7','VIP'),(68,85000,1,'F8','VIP'),(69,85000,1,'F9','VIP'),(70,85000,1,'F10','VIP'),(71,85000,1,'F11','VIP'),(72,85000,1,'F12','VIP'),(73,85000,1,'G1','VIP'),(74,85000,1,'G2','VIP'),(75,85000,1,'G3','VIP'),(76,85000,1,'G4','VIP'),(77,85000,1,'G5','VIP'),(78,85000,1,'G6','VIP'),(79,85000,1,'G7','VIP'),(80,85000,1,'G8','VIP'),(81,85000,1,'G9','VIP'),(82,85000,1,'G10','VIP'),(83,85000,1,'G11','VIP'),(84,85000,1,'G12','VIP'),(85,85000,1,'H1','VIP'),(86,85000,1,'H2','VIP'),(87,85000,1,'H3','VIP'),(88,85000,1,'H4','VIP'),(89,85000,1,'H5','VIP'),(90,85000,1,'H6','VIP'),(91,85000,1,'H7','VIP'),(92,85000,1,'H8','VIP'),(93,85000,1,'H9','VIP'),(94,85000,1,'H10','VIP'),(95,85000,1,'H11','VIP'),(96,85000,1,'H12','VIP'),(97,85000,1,'I3','VIP'),(98,85000,1,'I4','VIP'),(99,85000,1,'I5','VIP'),(100,85000,1,'I6','VIP'),(101,85000,1,'I7','VIP'),(102,85000,1,'I8','VIP'),(103,85000,1,'I9','VIP'),(104,85000,1,'I10','VIP'),(105,85000,1,'I11','VIP'),(106,85000,1,'I12','VIP'),(107,85000,1,'J3','VIP'),(108,85000,1,'J4','VIP'),(109,85000,1,'J5','VIP'),(110,85000,1,'J6','VIP'),(111,85000,1,'J7','VIP'),(112,85000,1,'J8','VIP'),(113,85000,1,'J9','VIP'),(114,85000,1,'J10','VIP'),(115,85000,1,'J11','VIP'),(116,85000,1,'J12','VIP'),(117,120000,1,'K3-4','COUPLE'),(118,120000,1,'K5-6','COUPLE'),(119,120000,1,'K7-8','COUPLE'),(120,120000,1,'K9-10','COUPLE'),(121,120000,1,'K11-12','COUPLE');
/*!40000 ALTER TABLE `seats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `showtimes`
--

DROP TABLE IF EXISTS `showtimes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `showtimes` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `show_date` date DEFAULT NULL,
  `show_time` time DEFAULT NULL,
  `movie_id` bigint DEFAULT NULL,
  `room_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKeltpyuei1d5g3n6ikpsjwwil6` (`movie_id`),
  KEY `FKrumrrbei9jppryk4teoyoetit` (`room_id`),
  CONSTRAINT `FKeltpyuei1d5g3n6ikpsjwwil6` FOREIGN KEY (`movie_id`) REFERENCES `movies` (`id`),
  CONSTRAINT `FKrumrrbei9jppryk4teoyoetit` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `showtimes`
--

LOCK TABLES `showtimes` WRITE;
/*!40000 ALTER TABLE `showtimes` DISABLE KEYS */;
INSERT INTO `showtimes` VALUES (1,'2026-04-05','09:00:00',1,1),(2,'2026-04-05','14:30:00',2,1),(3,'2026-04-05','19:00:00',14,2),(4,'2026-04-06','10:00:00',3,1),(5,'2026-04-05','10:30:00',5,3),(6,'2026-04-05','20:15:00',6,4),(7,'2026-04-06','15:00:00',7,3),(8,'2026-04-05','08:45:00',1,5),(9,'2026-04-05','18:30:00',14,6),(10,'2026-04-06','13:00:00',2,5),(11,'2026-04-05','11:00:00',3,7),(12,'2026-04-05','19:45:00',1,8),(13,'2026-04-06','21:00:00',6,7),(14,'2026-04-05','09:30:00',7,9),(15,'2026-04-05','16:00:00',5,10);
/*!40000 ALTER TABLE `showtimes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tickets`
--

DROP TABLE IF EXISTS `tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tickets` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `seat_name` varchar(255) DEFAULT NULL,
  `showtime_id` bigint DEFAULT NULL,
  `status` varchar(255) DEFAULT NULL,
  `booking_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKefja4avuu7g29t78mxifrsynb` (`booking_id`),
  CONSTRAINT `FKefja4avuu7g29t78mxifrsynb` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tickets`
--

LOCK TABLES `tickets` WRITE;
/*!40000 ALTER TABLE `tickets` DISABLE KEYS */;
INSERT INTO `tickets` VALUES (1,'A1',2,'SOLD',1),(2,'A2',2,'SOLD',1),(3,'A3',2,'SOLD',1),(4,'A4',2,'SOLD',1),(5,'A5',2,'SOLD',1);
/*!40000 ALTER TABLE `tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `address` varchar(255) DEFAULT NULL,
  `avatar_url` varchar(255) DEFAULT NULL,
  `birthday` date DEFAULT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `full_name` varchar(255) DEFAULT NULL,
  `gender` varchar(255) DEFAULT NULL,
  `is_active` bit(1) NOT NULL,
  `loyalty_points` int DEFAULT NULL,
  `passport_id` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `phone_number` varchar(255) DEFAULT NULL,
  `role` enum('ADMIN','CLIENT') NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,NULL,'http://localhost:8080/uploads/7831849d-18d7-4488-a983-ea0d1da5b271_Screenshot 2026-02-26 191601.png',NULL,'2026-04-02 04:35:02.047831','thotruongtran206@gmail.com','Trường Thọ',NULL,_binary '',275,NULL,'google_oauth2_dummy_password',NULL,'CLIENT','2026-04-06 08:39:54.965929'),(2,NULL,NULL,NULL,'2026-04-02 04:41:17.234345','tho@kof.com','Trần Trường Thọ',NULL,_binary '',0,NULL,'$2a$10$bgUL/FH9JNjftQbseXdju..L9sGOAWm.uJ9vaGQdBNNMSM5Mgf66O','0987934138','CLIENT','2026-04-06 08:22:09.407908'),(3,NULL,NULL,NULL,'2026-04-02 04:46:44.446331','tr.trwgtho@gmail.com','Thọ Trần Trường',NULL,_binary '',0,NULL,'google_oauth2_dummy_password',NULL,'CLIENT','2026-04-02 04:46:44.446331');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vouchers`
--

DROP TABLE IF EXISTS `vouchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vouchers` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `code` varchar(255) DEFAULT NULL,
  `discount_value` int DEFAULT NULL,
  `expiry_date` date DEFAULT NULL,
  `is_active` bit(1) DEFAULT NULL,
  `min_order_value` int DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK30ftp2biebbvpik8e49wlmady` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vouchers`
--

LOCK TABLES `vouchers` WRITE;
/*!40000 ALTER TABLE `vouchers` DISABLE KEYS */;
INSERT INTO `vouchers` VALUES (1,'KOF50K',50000,'2026-12-31',_binary '',200000,'Giảm 50k vé xem phim','FIXED'),(2,'KOFVIP',100000,'2026-12-31',_binary '',500000,'Giảm sập sàn 100k','FIXED');
/*!40000 ALTER TABLE `vouchers` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-04-06 15:46:25
