import type { TopicDef } from '../../types'

const r = String.raw

/**
 * Tận dụng chủ đề “l8-pt1” của bản thử. Phương trình tích và phương trình chứa
 * ẩn ở mẫu học ở lớp 9 theo sách Kết nối tri thức nên không đưa vào đây.
 */
export const phuongTrinhBacNhat: TopicDef = {
  slug: 'phuong-trinh-bac-nhat',
  title: 'Phương trình bậc nhất một ẩn',
  skills: [
    {
      slug: 'nhan-biet-nghiem',
      title: 'Nhận biết phương trình bậc nhất một ẩn và kiểm tra nghiệm',
      description: r`Nhận biết phương trình dạng $ax + b = 0$ với $a \neq 0$; thay giá trị vào hai vế để kiểm tra một số có là nghiệm không.`,
      examplePattern: r`Trong các phương trình $2x - 1 = 0$, $0x + 3 = 0$, $x^2 - 1 = 0$, phương trình nào là phương trình bậc nhất một ẩn? Số $2$ có là nghiệm của $2x - 1 = 3$ không?`,
      errors: [
        {
          slug: 'he-so-a-bang-0',
          label: 'Coi phương trình có hệ số a bằng 0 là phương trình bậc nhất',
          wrongExample: r`$0x + 3 = 0$ là phương trình bậc nhất một ẩn`,
          tip: r`Phương trình bậc nhất cần $a \neq 0$; ở đây $a = 0$ nên không phải.`,
        },
        {
          slug: 'nghiem-la-ve-phai',
          label: 'Lấy vế phải làm nghiệm',
          wrongExample: r`$x = 3$ là nghiệm của $2x - 1 = 3$ vì vế phải bằng $3$`,
          tip: r`Thay $x = 3$: $2 \cdot 3 - 1 = 5 \neq 3$; nghiệm là giá trị của $x$ làm hai vế bằng nhau, ở đây $x = 2$.`,
        },
      ],
    },
    {
      slug: 'giai-ax-b',
      title: 'Giải phương trình dạng ax + b = 0',
      description: r`Chuyển hạng tử tự do sang vế phải (đổi dấu) rồi chia hai vế cho hệ số $a \neq 0$.`,
      examplePattern: r`Giải các phương trình $3x + 7 = 0$ và $-2x + 5 = 0$.`,
      errors: [
        {
          slug: 'quen-doi-dau-chuyen-ve',
          label: 'Quên đổi dấu khi chuyển vế',
          wrongExample: r`$3x + 7 = 0 \Rightarrow 3x = 7$`,
          tip: r`Chuyển vế phải đổi dấu: $3x = -7$, nên $x = -\frac{7}{3}$.`,
        },
        {
          slug: 'chia-sai-dau',
          label: 'Chia hai vế sai, quên dấu âm của hệ số',
          wrongExample: r`$-2x = -5 \Rightarrow x = -\frac{5}{2}$`,
          tip: r`Chia hai vế cho $-2$: $x = \frac{-5}{-2} = \frac{5}{2}$.`,
        },
      ],
    },
    {
      slug: 'pt-co-ngoac',
      title: 'Giải phương trình có dấu ngoặc',
      description: r`Bỏ ngoặc bằng tính chất phân phối và quy tắc dấu, thu gọn rồi đưa về dạng $ax + b = 0$.`,
      examplePattern: r`Giải phương trình $5 - 2(x - 3) = 3x + 1$.`,
      errors: [
        {
          slug: 'bo-ngoac-sai-dau',
          label: 'Bỏ ngoặc có dấu trừ phía trước mà không đổi dấu',
          wrongExample: r`$5 - 2(x - 3) = 5 - 2x - 6$`,
          tip: r`$(-2) \cdot (-3) = 6$ nên $5 - 2(x - 3) = 5 - 2x + 6$; giải tiếp được $x = 2$.`,
        },
        {
          slug: 'nhan-phan-phoi-thieu',
          label: 'Nhân phân phối thiếu hạng tử',
          wrongExample: r`$-2(x - 3) = -2x - 3$`,
          tip: r`Nhân $-2$ với cả $x$ và $-3$: $-2x + 6$.`,
        },
      ],
    },
    {
      slug: 'an-o-hai-ve',
      title: 'Giải phương trình có ẩn ở hai vế',
      description: r`Chuyển các hạng tử chứa ẩn về một vế, hằng số về vế kia (đổi dấu), thu gọn, giải và thử lại.`,
      examplePattern: r`Giải phương trình $4x - 3 = 2x + 9$.`,
      errors: [
        {
          slug: 'chuyen-ve-khong-doi-dau',
          label: 'Chuyển hạng tử chứa ẩn sang vế kia mà không đổi dấu',
          wrongExample: r`$4x - 3 = 2x + 9 \Rightarrow 4x + 2x = 9 - 3$`,
          tip: r`$2x$ sang trái thành $-2x$, $-3$ sang phải thành $3$: $2x = 12$, $x = 6$.`,
        },
        {
          slug: 'khong-thu-lai-ket-luan',
          label: 'Không thử lại và không kết luận nghiệm',
          wrongExample: r`$2x = 12 \Rightarrow x = 6$ (dừng ở đây)`,
          tip: r`Thay $x = 6$: $21 = 21$, rồi viết “Vậy phương trình có nghiệm $x = 6$”.`,
        },
      ],
    },
    {
      slug: 'khu-mau',
      title: 'Giải phương trình chứa phân số bằng cách khử mẫu',
      description: r`Quy đồng mẫu số (là số) hai vế, nhân hai vế với mẫu chung để khử mẫu, rồi giải phương trình thu được.`,
      examplePattern: r`Giải phương trình $\frac{x - 1}{2} + \frac{x}{3} = 2$.`,
      errors: [
        {
          slug: 'quen-nhan-hang-tu-khong-mau',
          label: 'Khử mẫu nhưng quên nhân các hạng tử không có mẫu',
          wrongExample: r`$\frac{x - 1}{2} + \frac{x}{3} = 2 \Rightarrow 3(x - 1) + 2x = 2$`,
          tip: r`Nhân mẫu chung $6$ vào mọi hạng tử, kể cả vế phải: $3(x - 1) + 2x = 12$, nên $x = 3$.`,
        },
        {
          slug: 'tu-khong-ngoac',
          label: 'Quên tử là một khối khi phía trước có dấu trừ',
          wrongExample: r`$-\frac{x - 1}{2} \cdot 6 = -3x - 3$`,
          tip: r`Tử $x - 1$ là một khối: $-3(x - 1) = -3x + 3$.`,
        },
      ],
    },
    {
      slug: 'lap-phuong-trinh',
      title: 'Giải bài toán bằng cách lập phương trình',
      description: r`Chọn ẩn và đặt điều kiện, biểu diễn các đại lượng theo ẩn, lập phương trình, giải, đối chiếu điều kiện và trả lời (chuyển động, năng suất, tuổi, phần trăm).`,
      examplePattern: r`Một ô tô đi từ A đến B với vận tốc $40$ km/h, lúc về đi với vận tốc $50$ km/h nên hết ít hơn lúc đi $30$ phút. Tính quãng đường AB.`,
      errors: [
        {
          slug: 'thieu-don-vi-dieu-kien',
          label: 'Gọi ẩn không kèm đơn vị và điều kiện',
          wrongExample: r`Gọi quãng đường là $x$ rồi lập phương trình ngay`,
          tip: r`Viết đủ: “Gọi quãng đường AB là $x$ (km), $x > 0$”, rồi biểu diễn thời gian đi, về theo $x$.`,
        },
        {
          slug: 'quen-doi-don-vi',
          label: 'Lập phương trình khi đơn vị thời gian chưa thống nhất',
          wrongExample: r`$\frac{x}{40} - \frac{x}{50} = 30$`,
          tip: r`Vận tốc tính theo km/h nên thời gian phải đổi ra giờ: $30$ phút $= \frac{1}{2}$ giờ, được $x = 100$ km.`,
        },
      ],
    },
  ],
}
