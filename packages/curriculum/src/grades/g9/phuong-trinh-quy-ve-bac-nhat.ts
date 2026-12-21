import type { TopicDef } from '../../types'

const r = String.raw

export const phuongTrinhQuyVeBacNhat: TopicDef = {
  slug: 'phuong-trinh-quy-ve-bac-nhat',
  title: 'Phương trình quy về phương trình bậc nhất một ẩn',
  skills: [
    {
      slug: 'phuong-trinh-tich',
      title: 'Giải phương trình tích',
      description: r`Giải phương trình dạng $(ax + b)(cx + d) = 0$: tích bằng $0$ khi một trong các nhân tử bằng $0$.`,
      examplePattern: r`Giải phương trình $(2x - 3)(x + 5) = 0$.`,
      errors: [
        {
          slug: 'chi-mot-nhan-tu',
          label: 'Chỉ giải một nhân tử',
          wrongExample: r`$(2x - 3)(x + 5) = 0 \Rightarrow 2x - 3 = 0 \Rightarrow x = \frac{3}{2}$`,
          tip: r`Xét cả hai nhân tử: $2x - 3 = 0$ hoặc $x + 5 = 0$, nên phương trình có hai nghiệm $x = \frac{3}{2}$, $x = -5$.`,
        },
        {
          slug: 'tach-khi-ve-phai-khac-0',
          label: 'Tách từng nhân tử khi vế phải khác 0',
          wrongExample: r`$(x - 1)(x + 2) = 4 \Rightarrow x - 1 = 4$ hoặc $x + 2 = 4$`,
          tip: r`Chỉ tách được khi vế phải bằng $0$: chuyển vế, thu gọn $x^2 + x - 6 = 0$ rồi đưa về $(x - 2)(x + 3) = 0$.`,
        },
      ],
    },
    {
      slug: 'dua-ve-phuong-trinh-tich',
      title: 'Đưa phương trình về dạng phương trình tích',
      description: r`Chuyển mọi hạng tử về một vế rồi phân tích thành nhân tử (đặt nhân tử chung, hằng đẳng thức) để đưa về phương trình tích.`,
      examplePattern: r`Giải các phương trình $x^2 - 3x = 0$ và $(x + 1)^2 = 4(x + 1)$.`,
      errors: [
        {
          slug: 'chia-cho-an',
          label: 'Chia hai vế cho ẩn làm mất nghiệm',
          wrongExample: r`$x^2 = 3x \Rightarrow x = 3$`,
          tip: r`Chia cho $x$ làm mất nghiệm $x = 0$; chuyển vế rồi đặt nhân tử chung: $x(x - 3) = 0$.`,
        },
        {
          slug: 'chia-cho-bieu-thuc',
          label: 'Chia hai vế cho một biểu thức chứa ẩn',
          wrongExample: r`$(x + 1)^2 = 4(x + 1) \Rightarrow x + 1 = 4$`,
          tip: r`Làm vậy mất nghiệm $x = -1$; đưa về $(x + 1)(x + 1 - 4) = 0$, được $x = -1$ hoặc $x = 3$.`,
        },
      ],
    },
    {
      slug: 'dieu-kien-xac-dinh',
      title: 'Tìm điều kiện xác định của phương trình chứa ẩn ở mẫu',
      description: r`Điều kiện xác định là tất cả các mẫu thức đều khác $0$.`,
      examplePattern: r`Tìm điều kiện xác định của phương trình $\frac{x}{x - 2} + \frac{1}{x + 1} = 1$.`,
      errors: [
        {
          slug: 'thieu-mot-mau',
          label: 'Chỉ xét một mẫu thức',
          wrongExample: r`Điều kiện xác định: $x \neq 2$`,
          tip: r`Mọi mẫu đều phải khác $0$: $x \neq 2$ và $x \neq -1$.`,
        },
        {
          slug: 'dat-dieu-kien-cho-tu',
          label: 'Đặt điều kiện cho tử thức',
          wrongExample: r`Điều kiện xác định: $x \neq 0$ (vì $x$ ở tử)`,
          tip: r`Tử bằng $0$ không sao; chỉ mẫu phải khác $0$.`,
        },
      ],
    },
    {
      slug: 'giai-chua-an-o-mau',
      title: 'Giải phương trình chứa ẩn ở mẫu',
      description: r`Tìm điều kiện xác định, quy đồng và khử mẫu (nhân mỗi tử với nhân tử phụ), giải phương trình nhận được.`,
      examplePattern: r`Giải phương trình $\frac{2}{x} + \frac{3}{x - 2} = \frac{4}{x(x - 2)}$.`,
      errors: [
        {
          slug: 'bo-mau-khong-nhan-tu-phu',
          label: 'Bỏ mẫu mà không nhân tử với nhân tử phụ',
          wrongExample: r`$\frac{2}{x} + \frac{3}{x - 2} = \frac{4}{x(x - 2)} \Rightarrow 2 + 3 = 4$`,
          tip: r`Quy đồng mẫu $x(x - 2)$ trước: $2(x - 2) + 3x = 4$, nên $x = \frac{8}{5}$.`,
        },
        {
          slug: 'nhan-tu-phu-sai',
          label: 'Ghép sai nhân tử phụ',
          wrongExample: r`$2x + 3(x - 2) = 4$`,
          tip: r`Nhân tử phụ của $\frac{2}{x}$ là $x - 2$, của $\frac{3}{x - 2}$ là $x$: $2(x - 2) + 3x = 4$.`,
        },
      ],
    },
    {
      slug: 'doi-chieu-dieu-kien',
      title: 'Đối chiếu nghiệm với điều kiện xác định',
      description: r`Sau khi giải, loại các giá trị làm mẫu bằng $0$ và kết luận đúng tập nghiệm (có thể vô nghiệm).`,
      examplePattern: r`Giải phương trình $\frac{x + 3}{x - 1} = \frac{4}{x - 1} + 2$.`,
      errors: [
        {
          slug: 'khong-loai-nghiem',
          label: 'Không loại giá trị vi phạm điều kiện xác định',
          wrongExample: r`Khử mẫu được $x = 1$; vậy phương trình có nghiệm $x = 1$`,
          tip: r`$x = 1$ làm mẫu bằng $0$, vi phạm điều kiện $x \neq 1$: loại, phương trình vô nghiệm.`,
        },
        {
          slug: 'khong-ghi-dieu-kien',
          label: 'Khử mẫu ngay mà không ghi điều kiện xác định',
          wrongExample: r`$\frac{x + 3}{x - 1} = \frac{4}{x - 1} + 2 \Rightarrow x + 3 = 4 + 2(x - 1)$ (không ghi điều kiện)`,
          tip: r`Ghi “Điều kiện: $x \neq 1$” ngay dòng đầu để cuối bài có căn cứ đối chiếu.`,
        },
      ],
    },
  ],
}
