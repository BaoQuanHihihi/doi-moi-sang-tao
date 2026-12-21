import type { TopicDef } from '../../types'

const r = String.raw

export const canThuc: TopicDef = {
  slug: 'can-thuc',
  title: 'Căn bậc hai và căn bậc ba',
  skills: [
    {
      slug: 'can-bac-hai',
      title: 'Tìm căn bậc hai và căn bậc hai số học',
      description: r`Số dương $a$ có hai căn bậc hai là $\sqrt{a}$ và $-\sqrt{a}$; số $0$ có một căn bậc hai; số âm không có căn bậc hai.`,
      examplePattern: r`Tìm các căn bậc hai của $49$ và tính $\sqrt{0{,}36}$.`,
      errors: [
        {
          slug: 'chi-mot-can',
          label: 'Chỉ nêu một căn bậc hai của số dương',
          wrongExample: r`Căn bậc hai của $49$ là $7$`,
          tip: r`Số dương có hai căn bậc hai: $7$ và $-7$; còn $\sqrt{49} = 7$ là căn bậc hai số học.`,
        },
        {
          slug: 'can-so-am',
          label: 'Tính căn bậc hai của số âm',
          wrongExample: r`$\sqrt{-16} = -4$`,
          tip: r`$(-4)^2 = 16$ chứ không phải $-16$; số âm không có căn bậc hai.`,
        },
      ],
    },
    {
      slug: 'dieu-kien-xac-dinh',
      title: 'Tìm điều kiện xác định của căn thức bậc hai',
      description: r`$\sqrt{A}$ xác định khi $A \geq 0$; nếu $A$ là phân thức thì mẫu còn phải khác $0$.`,
      examplePattern: r`Tìm điều kiện xác định của $\sqrt{2x - 6}$ và $\sqrt{\frac{1}{x - 1}}$.`,
      errors: [
        {
          slug: 'dieu-kien-lon-hon-0',
          label: 'Đòi biểu thức dưới căn lớn hơn 0 thay vì lớn hơn hoặc bằng 0',
          wrongExample: r`$\sqrt{2x - 6}$ xác định khi $2x - 6 > 0$`,
          tip: r`$\sqrt{0} = 0$ vẫn xác định: điều kiện là $2x - 6 \geq 0$, tức $x \geq 3$.`,
        },
        {
          slug: 'quen-mau-khac-0',
          label: 'Quên điều kiện mẫu khác 0',
          wrongExample: r`$\sqrt{\frac{1}{x - 1}}$ xác định khi $x \geq 1$`,
          tip: r`$x = 1$ làm mẫu bằng $0$; cần $\frac{1}{x - 1} \geq 0$ và $x \neq 1$, tức $x > 1$.`,
        },
      ],
    },
    {
      slug: 'can-cua-binh-phuong',
      title: 'Dùng hằng đẳng thức căn của bình phương bằng giá trị tuyệt đối',
      description: r`Dùng $\sqrt{A^2} = |A|$ rồi xét dấu của $A$ để bỏ dấu giá trị tuyệt đối.`,
      examplePattern: r`Rút gọn $\sqrt{(3 - \sqrt{10})^2}$; rút gọn $\sqrt{x^2}$ với $x < 0$.`,
      errors: [
        {
          slug: 'quen-gia-tri-tuyet-doi',
          label: 'Bỏ căn và bình phương mà quên giá trị tuyệt đối',
          wrongExample: r`$\sqrt{(3 - \sqrt{10})^2} = 3 - \sqrt{10}$`,
          tip: r`$\sqrt{A^2} = |A|$; vì $3 < \sqrt{10}$ nên kết quả là $\sqrt{10} - 3$ (số dương).`,
        },
        {
          slug: 'bien-am',
          label: 'Cho căn của bình phương bằng chính biến âm',
          wrongExample: r`Với $x < 0$: $\sqrt{x^2} = x$`,
          tip: r`Căn bậc hai số học không âm: $\sqrt{x^2} = |x| = -x$ khi $x < 0$.`,
        },
      ],
    },
    {
      slug: 'nhan-chia-can',
      title: 'Khai căn bậc hai với phép nhân và phép chia',
      description: r`Dùng $\sqrt{ab} = \sqrt{a} \cdot \sqrt{b}$ ($a, b \geq 0$) và $\sqrt{\frac{a}{b}} = \frac{\sqrt{a}}{\sqrt{b}}$ ($a \geq 0$, $b > 0$) để tính.`,
      examplePattern: r`Tính $\sqrt{2} \cdot \sqrt{18}$ và $\frac{\sqrt{75}}{\sqrt{3}}$.`,
      errors: [
        {
          slug: 'tach-can-cua-tong',
          label: 'Tách căn của một tổng',
          wrongExample: r`$\sqrt{9 + 16} = \sqrt{9} + \sqrt{16} = 7$`,
          tip: r`Chỉ tách căn với phép nhân, chia: $\sqrt{9 + 16} = \sqrt{25} = 5$.`,
        },
        {
          slug: 'tach-voi-so-am',
          label: 'Tách căn khi các thừa số âm',
          wrongExample: r`$\sqrt{(-4) \cdot (-9)} = \sqrt{-4} \cdot \sqrt{-9}$`,
          tip: r`Quy tắc chỉ dùng cho số không âm; tính trực tiếp $\sqrt{36} = 6$.`,
        },
      ],
    },
    {
      slug: 'dua-thua-so',
      title: 'Đưa thừa số ra ngoài và vào trong dấu căn',
      description: r`Dùng $\sqrt{A^2B} = |A|\sqrt{B}$ ($B \geq 0$) để đưa thừa số ra ngoài dấu căn và ngược lại.`,
      examplePattern: r`Đưa thừa số ra ngoài dấu căn: $\sqrt{50}$; $\sqrt{12x^2}$ với $x < 0$.`,
      errors: [
        {
          slug: 'chia-doi-so-duoi-can',
          label: 'Chia đôi số dưới căn thay vì khai căn thừa số chính phương',
          wrongExample: r`$\sqrt{50} = 25\sqrt{2}$`,
          tip: r`Tách $50 = 25 \cdot 2$ rồi khai căn $25$: $\sqrt{50} = 5\sqrt{2}$.`,
        },
        {
          slug: 'quen-dau-khi-dua-ra',
          label: 'Quên xét dấu khi đưa biến ra ngoài dấu căn',
          wrongExample: r`Với $x < 0$: $\sqrt{12x^2} = 2x\sqrt{3}$`,
          tip: r`$\sqrt{x^2} = |x| = -x$ nên $\sqrt{12x^2} = -2x\sqrt{3}$ (là số dương).`,
        },
      ],
    },
    {
      slug: 'truc-can-thuc',
      title: 'Trục căn thức ở mẫu',
      description: r`Nhân cả tử và mẫu với $\sqrt{b}$ hoặc với biểu thức liên hợp ($\sqrt{a} + b$ ứng với $\sqrt{a} - b$) để mẫu không còn căn.`,
      examplePattern: r`Trục căn thức ở mẫu: $\frac{6}{\sqrt{3}}$ và $\frac{2}{\sqrt{5} - 1}$.`,
      errors: [
        {
          slug: 'can-nhan-can-sai',
          label: 'Tính sai tích hai căn giống nhau ở mẫu',
          wrongExample: r`$\frac{6}{\sqrt{3}} = \frac{6\sqrt{3}}{9}$`,
          tip: r`$\sqrt{3} \cdot \sqrt{3} = 3$: $\frac{6\sqrt{3}}{3} = 2\sqrt{3}$.`,
        },
        {
          slug: 'khong-dung-lien-hop',
          label: 'Nhân với chính mẫu thay vì biểu thức liên hợp',
          wrongExample: r`$\frac{2}{\sqrt{5} - 1} = \frac{2(\sqrt{5} - 1)}{(\sqrt{5} - 1)^2}$`,
          tip: r`Nhân với liên hợp $\sqrt{5} + 1$ để có hiệu hai bình phương: $(\sqrt{5} - 1)(\sqrt{5} + 1) = 4$, kết quả $\frac{\sqrt{5} + 1}{2}$.`,
        },
      ],
    },
    {
      slug: 'rut-gon',
      title: 'Rút gọn biểu thức chứa căn thức bậc hai',
      description: r`Đưa các căn về căn đồng dạng, cộng trừ căn đồng dạng, kết hợp trục căn thức và hằng đẳng thức để rút gọn.`,
      examplePattern: r`Rút gọn $\sqrt{12} + 2\sqrt{27} - \sqrt{75}$.`,
      errors: [
        {
          slug: 'cong-so-duoi-can',
          label: 'Cộng các số dưới dấu căn',
          wrongExample: r`$\sqrt{12} + \sqrt{27} = \sqrt{39}$`,
          tip: r`Đưa về căn đồng dạng: $2\sqrt{3} + 3\sqrt{3} = 5\sqrt{3}$.`,
        },
        {
          slug: 'cong-can-khong-dong-dang',
          label: 'Cộng các căn không đồng dạng',
          wrongExample: r`$2\sqrt{3} + 3\sqrt{2} = 5\sqrt{5}$`,
          tip: r`Chỉ cộng các căn có cùng biểu thức dưới căn; $2\sqrt{3} + 3\sqrt{2}$ để nguyên.`,
        },
      ],
    },
    {
      slug: 'can-bac-ba',
      title: 'Tính căn bậc ba',
      description: r`Căn bậc ba của $a$ là số $x$ sao cho $x^3 = a$; mọi số thực đều có đúng một căn bậc ba.`,
      examplePattern: r`Tính $\sqrt[3]{-27}$ và $\sqrt[3]{\frac{8}{125}}$.`,
      errors: [
        {
          slug: 'can-ba-so-am',
          label: 'Cho rằng số âm không có căn bậc ba',
          wrongExample: r`$\sqrt[3]{-27}$ không xác định`,
          tip: r`$(-3)^3 = -27$ nên $\sqrt[3]{-27} = -3$; căn bậc ba xác định với mọi số.`,
        },
        {
          slug: 'chia-ba',
          label: 'Chia cho 3 thay vì khai căn bậc ba',
          wrongExample: r`$\sqrt[3]{27} = 9$`,
          tip: r`Tìm số có lập phương bằng $27$: $3^3 = 27$ nên $\sqrt[3]{27} = 3$.`,
        },
      ],
    },
  ],
}
