import type { TopicDef } from '../../types'

const r = String.raw

export const batDangThuc: TopicDef = {
  slug: 'bat-dang-thuc',
  title: 'Bất đẳng thức và bất phương trình bậc nhất một ẩn',
  skills: [
    {
      slug: 'tinh-chat-cong-bac-cau',
      title: 'Dùng tính chất bắc cầu và liên hệ với phép cộng',
      description: r`Cộng (trừ) hai vế của bất đẳng thức với cùng một số thì giữ nguyên chiều; nếu $a > b$ và $b > c$ thì $a > c$.`,
      examplePattern: r`Cho $a > b$. So sánh $a + 3$ và $b + 3$; $a - 5$ và $b - 5$.`,
      errors: [
        {
          slug: 'doi-chieu-khi-tru',
          label: 'Đổi chiều khi trừ hai vế cho cùng một số',
          wrongExample: r`$a > b \Rightarrow a - 5 < b - 5$`,
          tip: r`Cộng hay trừ cùng một số thì giữ chiều: $a - 5 > b - 5$; thử $a = 3$, $b = 1$.`,
        },
        {
          slug: 'bac-cau-nguoc-chieu',
          label: 'Bắc cầu hai bất đẳng thức ngược chiều',
          wrongExample: r`$a > b$ và $b < c$ nên $a > c$`,
          tip: r`Bắc cầu cần cùng chiều ($a > b$, $b > c$); ở đây chưa so sánh được $a$ và $c$.`,
        },
      ],
    },
    {
      slug: 'tinh-chat-nhan',
      title: 'Dùng liên hệ giữa thứ tự và phép nhân',
      description: r`Nhân hai vế với cùng một số dương thì giữ chiều, với cùng một số âm thì đổi chiều.`,
      examplePattern: r`Cho $a < b$. So sánh $-3a$ và $-3b$; $\frac{a}{2}$ và $\frac{b}{2}$.`,
      errors: [
        {
          slug: 'nhan-so-am-giu-chieu',
          label: 'Nhân với số âm mà không đổi chiều',
          wrongExample: r`$a < b \Rightarrow -3a < -3b$`,
          tip: r`Nhân với số âm phải đổi chiều: $-3a > -3b$; thử $a = 1$, $b = 2$: $-3 > -6$.`,
        },
        {
          slug: 'nhan-bieu-thuc-chua-ro-dau',
          label: 'Nhân với một biểu thức chưa rõ dấu',
          wrongExample: r`$a < b \Rightarrow ac < bc$`,
          tip: r`Chỉ đúng khi $c > 0$; với $c < 0$ phải đổi chiều, với $c = 0$ hai vế bằng nhau.`,
        },
      ],
    },
    {
      slug: 'chung-minh-bat-dang-thuc',
      title: 'Chứng minh bất đẳng thức đơn giản',
      description: r`Chứng minh bằng cách xét hiệu hai vế hoặc biến đổi tương đương về một bất đẳng thức đúng, như $(a - b)^2 \geq 0$.`,
      examplePattern: r`Chứng minh $a^2 + b^2 \geq 2ab$ với mọi số thực $a$, $b$.`,
      errors: [
        {
          slug: 'thu-vai-so',
          label: 'Thử vài giá trị rồi kết luận đúng với mọi số',
          wrongExample: r`Thử $a = 1$, $b = 2$: $5 \geq 4$ đúng nên $a^2 + b^2 \geq 2ab$ với mọi $a$, $b$`,
          tip: r`Thử số chỉ để kiểm tra; chứng minh bằng hiệu: $a^2 + b^2 - 2ab = (a - b)^2 \geq 0$.`,
        },
        {
          slug: 'suy-ra-mot-chieu',
          label: 'Suy ra từ điều cần chứng minh một chiều',
          wrongExample: r`$a^2 + b^2 \geq 2ab \Rightarrow (a - b)^2 \geq 0$ (đúng) nên điều phải chứng minh đúng`,
          tip: r`Đi từ điều đã biết đúng: $(a - b)^2 \geq 0$ rồi khai triển suy ra $a^2 + b^2 \geq 2ab$, hoặc dùng các bước tương đương $\Leftrightarrow$.`,
        },
      ],
    },
    {
      slug: 'giai-bat-phuong-trinh',
      title: 'Giải bất phương trình bậc nhất một ẩn',
      description: r`Dùng quy tắc chuyển vế (đổi dấu) và quy tắc nhân, chia (đổi chiều khi nhân, chia số âm) để giải bất phương trình $ax + b > 0$ (hoặc $<$, $\leq$, $\geq$).`,
      examplePattern: r`Giải các bất phương trình $3x - 5 > 7$ và $-2x + 1 \leq 9$.`,
      errors: [
        {
          slug: 'chia-so-am-khong-doi-chieu',
          label: 'Chia cho số âm mà không đổi chiều',
          wrongExample: r`$-2x \leq 8 \Rightarrow x \leq -4$`,
          tip: r`Chia hai vế cho $-2$ phải đổi chiều: $x \geq -4$; thử $x = 0$ vào bất phương trình ban đầu.`,
        },
        {
          slug: 'chuyen-ve-khong-doi-dau',
          label: 'Chuyển vế mà không đổi dấu',
          wrongExample: r`$3x - 5 > 7 \Rightarrow 3x > 2$`,
          tip: r`Chuyển $-5$ sang vế phải thành $5$: $3x > 12$, nên $x > 4$.`,
        },
      ],
    },
    {
      slug: 'bat-phuong-trinh-dua-ve',
      title: 'Giải bất phương trình đưa được về dạng bậc nhất',
      description: r`Bỏ ngoặc, khử mẫu (nhân với số dương), chuyển vế để đưa về bất phương trình bậc nhất rồi giải.`,
      examplePattern: r`Giải bất phương trình $\frac{x - 1}{3} - \frac{x}{2} < 1$.`,
      errors: [
        {
          slug: 'khu-mau-thieu',
          label: 'Khử mẫu nhưng quên nhân vế không có mẫu',
          wrongExample: r`$\frac{x - 1}{3} - \frac{x}{2} < 1 \Rightarrow 2(x - 1) - 3x < 1$`,
          tip: r`Nhân $6$ vào mọi hạng tử kể cả vế phải: $2(x - 1) - 3x < 6$, được $x > -8$.`,
        },
        {
          slug: 'bo-ngoac-sai',
          label: 'Bỏ ngoặc sai',
          wrongExample: r`$2(x - 1) - 3x = 2x - 1 - 3x$`,
          tip: r`$2 \cdot (-1) = -2$: $2x - 2 - 3x = -x - 2$.`,
        },
      ],
    },
    {
      slug: 'bat-phuong-trinh-thuc-te',
      title: 'Giải bài toán thực tế bằng bất phương trình',
      description: r`Chọn ẩn, lập bất phương trình từ các cụm như “không vượt quá”, “ít nhất”, giải rồi chọn nghiệm phù hợp điều kiện thực tế.`,
      examplePattern: r`An có $100\,000$ đồng, mua một hộp bút giá $25\,000$ đồng và một số quyển vở giá $8\,000$ đồng một quyển. An mua được nhiều nhất bao nhiêu quyển vở?`,
      errors: [
        {
          slug: 'lam-tron-len',
          label: 'Làm tròn lên khi ẩn là số tự nhiên',
          wrongExample: r`$x \leq 9{,}375$ nên mua được nhiều nhất $10$ quyển`,
          tip: r`$x$ là số tự nhiên và không vượt quá $9{,}375$: nhiều nhất $9$ quyển.`,
        },
        {
          slug: 'chon-sai-chieu',
          label: 'Chọn sai chiều bất đẳng thức khi lập bất phương trình',
          wrongExample: r`$25\,000 + 8\,000x \geq 100\,000$`,
          tip: r`Số tiền phải trả không vượt quá số tiền đang có: $25\,000 + 8\,000x \leq 100\,000$.`,
        },
      ],
    },
  ],
}
