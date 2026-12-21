import type { TopicDef } from '../../types'

const r = String.raw

export const phanThuc: TopicDef = {
  slug: 'phan-thuc',
  title: 'Phân thức đại số',
  skills: [
    {
      slug: 'dieu-kien-xac-dinh',
      title: 'Tìm điều kiện xác định của phân thức',
      description: r`Phân thức $\frac{A}{B}$ xác định khi $B \neq 0$; tìm các giá trị của biến làm mẫu bằng $0$ để loại.`,
      examplePattern: r`Tìm điều kiện xác định của phân thức $\frac{x + 1}{x^2 - 4}$.`,
      errors: [
        {
          slug: 'xet-tu-khac-0',
          label: 'Đặt điều kiện cho tử thay vì mẫu',
          wrongExample: r`$\frac{x + 1}{x^2 - 4}$ xác định khi $x \neq -1$`,
          tip: r`Chỉ mẫu cần khác $0$: $x^2 - 4 \neq 0$, tức $x \neq 2$ và $x \neq -2$.`,
        },
        {
          slug: 'thieu-gia-tri-am',
          label: 'Bỏ sót giá trị âm làm mẫu bằng 0',
          wrongExample: r`$x^2 - 4 \neq 0 \Leftrightarrow x \neq 2$`,
          tip: r`$(-2)^2 - 4 = 0$ cũng làm mẫu bằng $0$: điều kiện là $x \neq 2$ và $x \neq -2$.`,
        },
      ],
    },
    {
      slug: 'phan-thuc-bang-nhau',
      title: 'Kiểm tra hai phân thức bằng nhau',
      description: r`Dùng $\frac{A}{B} = \frac{C}{D}$ khi $A \cdot D = B \cdot C$, hoặc nhân, chia cả tử và mẫu với cùng một đa thức khác $0$.`,
      examplePattern: r`Hai phân thức $\frac{x}{x - 1}$ và $\frac{x^2 + x}{x^2 - 1}$ có bằng nhau không?`,
      errors: [
        {
          slug: 'bot-hang-tu',
          label: 'Bớt cùng một hạng tử ở tử và mẫu',
          wrongExample: r`$\frac{x + 2}{x + 3} = \frac{2}{3}$`,
          tip: r`Chỉ được nhân hoặc chia tử và mẫu cho cùng một đa thức khác $0$, không được cộng, trừ; thử $x = 1$: $\frac{3}{4} \neq \frac{2}{3}$.`,
        },
        {
          slug: 'nhan-cheo-sai',
          label: 'Nhân sai cặp khi kiểm tra tích chéo',
          wrongExample: r`$\frac{A}{B} = \frac{C}{D}$ khi $A \cdot C = B \cdot D$`,
          tip: r`Tích chéo là tử bên này nhân mẫu bên kia: $A \cdot D = B \cdot C$.`,
        },
      ],
    },
    {
      slug: 'rut-gon',
      title: 'Rút gọn phân thức',
      description: r`Phân tích tử và mẫu thành nhân tử rồi chia cả tử và mẫu cho nhân tử chung.`,
      examplePattern: r`Rút gọn phân thức $\frac{x^2 - 9}{x^2 + 3x}$.`,
      errors: [
        {
          slug: 'gian-uoc-hang-tu',
          label: 'Giản ước hạng tử thay vì nhân tử',
          wrongExample: r`$\frac{x^2 - 9}{x^2 + 3x} = \frac{-9}{3x}$`,
          tip: r`Chỉ giản ước nhân tử chung; phân tích trước: $\frac{(x - 3)(x + 3)}{x(x + 3)} = \frac{x - 3}{x}$.`,
        },
        {
          slug: 'chua-phan-tich-het',
          label: 'Chưa phân tích hết mẫu nên không thấy nhân tử chung',
          wrongExample: r`$\frac{2x + 4}{x^2 - 4} = \frac{2(x + 2)}{x^2 - 4}$ không rút gọn được nữa`,
          tip: r`$x^2 - 4 = (x - 2)(x + 2)$ nên rút gọn được thành $\frac{2}{x - 2}$.`,
        },
      ],
    },
    {
      slug: 'quy-dong',
      title: 'Quy đồng mẫu thức nhiều phân thức',
      description: r`Phân tích các mẫu thành nhân tử, tìm mẫu thức chung, tìm nhân tử phụ rồi nhân cả tử và mẫu với nhân tử phụ.`,
      examplePattern: r`Quy đồng mẫu thức hai phân thức $\frac{1}{x^2 - 1}$ và $\frac{2}{x^2 + x}$.`,
      errors: [
        {
          slug: 'mau-chung-la-tich',
          label: 'Lấy tích các mẫu làm mẫu thức chung',
          wrongExample: r`Mẫu thức chung là $(x^2 - 1)(x^2 + x)$`,
          tip: r`Phân tích: $(x - 1)(x + 1)$ và $x(x + 1)$; nhân tử chung chỉ lấy một lần: mẫu chung là $x(x - 1)(x + 1)$.`,
        },
        {
          slug: 'quen-nhan-tu',
          label: 'Nhân mẫu với nhân tử phụ nhưng quên nhân tử',
          wrongExample: r`$\frac{1}{x^2 - 1} = \frac{1}{x(x - 1)(x + 1)}$`,
          tip: r`Mẫu nhân thêm $x$ thì tử cũng nhân $x$: $\frac{x}{x(x - 1)(x + 1)}$.`,
        },
      ],
    },
    {
      slug: 'cong-tru',
      title: 'Cộng, trừ phân thức đại số',
      description: r`Cộng, trừ phân thức cùng mẫu; quy đồng rồi cộng, trừ phân thức khác mẫu; rút gọn kết quả.`,
      examplePattern: r`Tính $\frac{x}{x - 2} - \frac{4}{x^2 - 2x}$.`,
      errors: [
        {
          slug: 'cong-tu-cong-mau',
          label: 'Cộng tử với tử, mẫu với mẫu',
          wrongExample: r`$\frac{1}{x} + \frac{1}{2} = \frac{2}{x + 2}$`,
          tip: r`Phải quy đồng: $\frac{2}{2x} + \frac{x}{2x} = \frac{x + 2}{2x}$; thử $x = 2$: $1 \neq \frac{1}{2}$.`,
        },
        {
          slug: 'tru-tu-khong-ngoac',
          label: 'Trừ tử thức mà không đặt trong ngoặc',
          wrongExample: r`$\frac{x}{x - 1} - \frac{x + 1}{x - 1} = \frac{x - x + 1}{x - 1}$`,
          tip: r`Tử bị trừ là một khối: $x - (x + 1) = -1$, kết quả $\frac{-1}{x - 1}$.`,
        },
      ],
    },
    {
      slug: 'nhan-chia',
      title: 'Nhân, chia phân thức đại số',
      description: r`Nhân tử với tử, mẫu với mẫu; chia là nhân với phân thức nghịch đảo; phân tích thành nhân tử và rút gọn trước khi nhân.`,
      examplePattern: r`Tính $\frac{x^2 - 1}{2x} \cdot \frac{4x^2}{x + 1}$ và $\frac{x - 3}{x} : \frac{x^2 - 9}{x^2}$.`,
      errors: [
        {
          slug: 'chia-khong-nghich-dao',
          label: 'Chia mà không đảo ngược phân thức chia',
          wrongExample: r`$\frac{x - 3}{x} : \frac{x^2 - 9}{x^2} = \frac{x - 3}{x} \cdot \frac{x^2 - 9}{x^2}$`,
          tip: r`Chia là nhân với nghịch đảo: $\frac{x - 3}{x} \cdot \frac{x^2}{(x - 3)(x + 3)} = \frac{x}{x + 3}$.`,
        },
        {
          slug: 'nhan-truoc-rut-gon-sau',
          label: 'Nhân bung ra rồi không rút gọn được',
          wrongExample: r`$\frac{x^2 - 1}{2x} \cdot \frac{4x^2}{x + 1} = \frac{4x^4 - 4x^2}{2x^2 + 2x}$`,
          tip: r`Phân tích và rút gọn trước khi nhân: $\frac{(x - 1)(x + 1) \cdot 4x^2}{2x(x + 1)} = 2x(x - 1)$.`,
        },
      ],
    },
    {
      slug: 'gia-tri-phan-thuc',
      title: 'Tính giá trị của phân thức tại giá trị cho trước của biến',
      description: r`Kiểm tra điều kiện xác định, rút gọn phân thức rồi thay giá trị của biến; kết luận không xác định nếu mẫu ban đầu bằng $0$.`,
      examplePattern: r`Tính giá trị của $\frac{x^2 - 4}{x^2 + 2x}$ tại $x = 3$ và tại $x = -2$.`,
      errors: [
        {
          slug: 'bo-qua-dieu-kien',
          label: 'Thay vào phân thức đã rút gọn khi giá trị không thỏa điều kiện',
          wrongExample: r`Rút gọn được $\frac{x - 2}{x}$ nên tại $x = -2$ giá trị là $2$`,
          tip: r`Tại $x = -2$ mẫu ban đầu $x^2 + 2x = 0$ nên phân thức không xác định; luôn đối chiếu điều kiện trước.`,
        },
        {
          slug: 'thay-so-am-sai',
          label: 'Sai dấu khi thay số âm vào mẫu',
          wrongExample: r`Tại $x = -1$: $x^2 + 2x = 1 + 2 = 3$`,
          tip: r`$2 \cdot (-1) = -2$ nên $x^2 + 2x = 1 - 2 = -1$.`,
        },
      ],
    },
  ],
}
