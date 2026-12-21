import type { TopicDef } from '../../types'

const r = String.raw

export const soThapPhan: TopicDef = {
  slug: 'so-thap-phan',
  title: 'Số thập phân, tỉ số và tỉ số phần trăm',
  skills: [
    {
      slug: 'phan-so-thap-phan',
      title: 'Đổi giữa phân số thập phân và số thập phân',
      description: r`Viết phân số thập phân (mẫu là $10$, $100$, $1000$, …) dưới dạng số thập phân và ngược lại, kể cả số âm.`,
      examplePattern: r`Viết $\frac{-27}{100}$ và $\frac{3}{1000}$ dưới dạng số thập phân; viết $-1{,}25$ dưới dạng phân số tối giản.`,
      errors: [
        {
          slug: 'sai-so-chu-so-thap-phan',
          label: 'Đếm sai số chữ số ở phần thập phân',
          wrongExample: r`$\frac{3}{1000} = 0{,}03$`,
          tip: r`Mẫu có ba chữ số $0$ thì phần thập phân có ba chữ số: $\frac{3}{1000} = 0{,}003$.`,
        },
        {
          slug: 'mat-dau-am',
          label: 'Bỏ mất dấu âm khi đổi',
          wrongExample: r`$-1{,}25 = \frac{5}{4}$`,
          tip: r`Giữ dấu trước rồi mới đổi phần số: $-1{,}25 = -\frac{125}{100} = -\frac{5}{4}$.`,
        },
      ],
    },
    {
      slug: 'so-sanh-so-thap-phan',
      title: 'So sánh và sắp xếp số thập phân',
      description: r`So sánh hai số thập phân (dương, âm) bằng cách so phần nguyên rồi lần lượt từng hàng của phần thập phân.`,
      examplePattern: r`Sắp xếp $-2{,}35$; $-2{,}4$; $0{,}5$; $-0{,}05$ theo thứ tự tăng dần.`,
      errors: [
        {
          slug: 'nhieu-chu-so-hon-thi-lon-hon',
          label: 'Cho rằng số có nhiều chữ số thập phân hơn thì lớn hơn',
          wrongExample: r`$2{,}35 > 2{,}4$ vì $35 > 4$`,
          tip: r`Viết thêm chữ số $0$ cho đủ hàng rồi so từng hàng: $2{,}40 > 2{,}35$.`,
        },
        {
          slug: 'so-sanh-so-am',
          label: 'So sánh hai số thập phân âm như hai số dương',
          wrongExample: r`$-2{,}4 > -2{,}35$`,
          tip: r`Với số âm, số có phần số lớn hơn thì nhỏ hơn: $2{,}4 > 2{,}35$ nên $-2{,}4 < -2{,}35$.`,
        },
      ],
    },
    {
      slug: 'cong-tru-so-thap-phan',
      title: 'Cộng, trừ số thập phân',
      description: r`Cộng, trừ số thập phân (kể cả số âm) bằng cách đặt các dấu phẩy thẳng cột.`,
      examplePattern: r`Tính $12{,}5 - 7{,}86$; $(-3{,}2) + 1{,}75$.`,
      errors: [
        {
          slug: 'dat-lech-dau-phay',
          label: 'Đặt tính căn lề phải thay vì thẳng cột dấu phẩy',
          wrongExample: r`$3{,}5 + 1{,}25 = 1{,}60$`,
          tip: r`Đặt các dấu phẩy thẳng cột, thêm $0$ cho đủ hàng: $3{,}50 + 1{,}25 = 4{,}75$.`,
        },
        {
          slug: 'sai-dau-khi-khac-dau',
          label: 'Sai dấu khi cộng hai số thập phân khác dấu',
          wrongExample: r`$(-3{,}2) + 1{,}75 = 1{,}45$`,
          tip: r`Khác dấu: lấy $3{,}2 - 1{,}75 = 1{,}45$ rồi đặt dấu của số có phần số lớn hơn: $-1{,}45$.`,
        },
      ],
    },
    {
      slug: 'nhan-chia-so-thap-phan',
      title: 'Nhân, chia số thập phân',
      description: r`Nhân, chia số thập phân; nhân, chia nhẩm với $10$, $100$, $0{,}1$, $0{,}01$.`,
      examplePattern: r`Tính $2{,}4 \cdot 0{,}15$; $7{,}2 : 0{,}06$.`,
      errors: [
        {
          slug: 'dat-sai-dau-phay-o-tich',
          label: 'Đặt dấu phẩy ở tích sai vì không đếm đủ chữ số thập phân',
          wrongExample: r`$2{,}4 \cdot 0{,}15 = 3{,}6$`,
          tip: r`Hai thừa số có tổng $1 + 2 = 3$ chữ số thập phân; $24 \cdot 15 = 360$ nên tích là $0{,}360 = 0{,}36$.`,
        },
        {
          slug: 'chia-cho-so-thap-phan',
          label: 'Chia cho số thập phân mà không dời dấu phẩy ở số bị chia',
          wrongExample: r`$7{,}2 : 0{,}06 = 7{,}2 : 6 = 1{,}2$`,
          tip: r`Dời dấu phẩy của cả hai số sang phải cùng số chữ số: $720 : 6 = 120$; chia cho số nhỏ hơn $1$ thì thương lớn hơn số bị chia.`,
        },
      ],
    },
    {
      slug: 'lam-tron',
      title: 'Làm tròn số và ước lượng kết quả',
      description: r`Làm tròn số thập phân, số tự nhiên đến hàng cho trước; dùng số làm tròn để ước lượng kết quả phép tính.`,
      examplePattern: r`Làm tròn $3{,}1416$ đến hàng phần trăm; làm tròn $12\,467$ đến hàng trăm.`,
      errors: [
        {
          slug: 'cat-bo-khong-xet',
          label: 'Cắt bỏ phần sau mà không xét chữ số bỏ đi đầu tiên',
          wrongExample: r`Làm tròn $2{,}678$ đến hàng phần trăm được $2{,}67$`,
          tip: r`Nhìn chữ số ngay sau hàng làm tròn: $8 \geq 5$ nên tăng hàng phần trăm thêm $1$: $2{,}68$.`,
        },
        {
          slug: 'giu-chu-so-0-thap-phan',
          label: 'Thay các chữ số bỏ đi ở phần thập phân bằng chữ số 0',
          wrongExample: r`$3{,}1416 \approx 3{,}1400$`,
          tip: r`Ở phần thập phân, chữ số bỏ đi thì xóa hẳn: $3{,}14$; chỉ ở phần nguyên mới thay bằng $0$ (ví dụ $12\,467 \approx 12\,500$).`,
        },
        {
          slug: 'lam-tron-day-chuyen',
          label: 'Làm tròn nhiều lần liên tiếp',
          wrongExample: r`Làm tròn $1{,}2449$ đến hàng phần trăm: $1{,}2449 \approx 1{,}245 \approx 1{,}25$`,
          tip: r`Chỉ xét một lần chữ số ngay sau hàng làm tròn: đó là $4 < 5$ nên $1{,}2449 \approx 1{,}24$.`,
        },
      ],
    },
    {
      slug: 'ti-so',
      title: 'Lập tỉ số của hai số, hai đại lượng cùng loại',
      description: r`Lập tỉ số của hai số, của hai đại lượng cùng loại (đổi về cùng đơn vị) và rút gọn.`,
      examplePattern: r`Tính tỉ số của $40$ cm và $2$ m.`,
      errors: [
        {
          slug: 'khac-don-vi',
          label: 'Lập tỉ số khi hai đại lượng chưa cùng đơn vị',
          wrongExample: r`Tỉ số của $40$ cm và $2$ m là $\frac{40}{2} = 20$`,
          tip: r`Đổi cùng đơn vị trước: $2$ m $= 200$ cm, tỉ số là $\frac{40}{200} = \frac{1}{5}$.`,
        },
        {
          slug: 'dao-thu-tu-ti-so',
          label: 'Đảo thứ tự hai số trong tỉ số',
          wrongExample: r`Tỉ số của $40$ cm và $200$ cm là $\frac{200}{40} = 5$`,
          tip: r`Tỉ số của $a$ và $b$ là $\frac{a}{b}$: số được nhắc trước đứng ở tử.`,
        },
      ],
    },
    {
      slug: 'ti-so-phan-tram',
      title: 'Tính tỉ số phần trăm của hai số',
      description: r`Tính tỉ số phần trăm của $a$ và $b$: $\frac{a}{b} \cdot 100\%$.`,
      examplePattern: r`Lớp có $36$ học sinh, $27$ em đạt điểm khá trở lên. Tính tỉ số phần trăm số học sinh đạt khá trở lên.`,
      errors: [
        {
          slug: 'quen-nhan-100',
          label: 'Quên nhân với 100 trước khi viết kí hiệu %',
          wrongExample: r`$\frac{27}{36} = 0{,}75\%$`,
          tip: r`$0{,}75 = \frac{75}{100} = 75\%$: nhân với $100$ rồi mới thêm kí hiệu $\%$.`,
        },
        {
          slug: 'lay-tong-chia-phan',
          label: 'Lấy tổng chia cho phần',
          wrongExample: r`$\frac{36}{27} \cdot 100\% \approx 133\%$`,
          tip: r`Lấy phần chia cho tổng; một phần của lớp không thể vượt quá $100\%$.`,
        },
      ],
    },
    {
      slug: 'bai-toan-phan-tram',
      title: 'Giải bài toán giảm giá, tăng giá theo phần trăm',
      description: r`Tìm giá trị phần trăm của một số, tìm một số biết giá trị phần trăm của nó; tính giá sau khi giảm hoặc tăng.`,
      examplePattern: r`Một chiếc áo giá $250\,000$ đồng được giảm $20\%$. Giá sau khi giảm là bao nhiêu?`,
      errors: [
        {
          slug: 'lay-tien-giam-lam-gia-moi',
          label: 'Lấy số tiền được giảm làm giá phải trả',
          wrongExample: r`Giá sau giảm là $250\,000 \cdot 20\% = 50\,000$ đồng`,
          tip: r`$50\,000$ đồng mới là phần được giảm; giá phải trả là $250\,000 - 50\,000 = 200\,000$ đồng.`,
        },
        {
          slug: 'tru-thang-so-phan-tram',
          label: 'Trừ thẳng số phần trăm vào giá tiền',
          wrongExample: r`$250\,000 - 20 = 249\,980$ đồng`,
          tip: r`$20\%$ là $20$ phần trăm của giá gốc, phải đổi ra tiền trước: $250\,000 \cdot \frac{20}{100} = 50\,000$ đồng.`,
        },
      ],
    },
  ],
}
