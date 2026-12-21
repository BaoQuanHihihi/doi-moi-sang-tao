import type { TopicDef } from '../../types'

const r = String.raw

/** Tận dụng chủ đề “l8-hdt” của bản thử. */
export const hangDangThuc: TopicDef = {
  slug: 'hang-dang-thuc',
  title: 'Hằng đẳng thức đáng nhớ',
  skills: [
    {
      slug: 'binh-phuong-tong-hieu',
      title: 'Khai triển bình phương của một tổng, một hiệu',
      description: r`Dùng $(a + b)^2 = a^2 + 2ab + b^2$ và $(a - b)^2 = a^2 - 2ab + b^2$, kể cả khi $a$, $b$ có hệ số.`,
      examplePattern: r`Khai triển $(2x + 3)^2$ và $(x - 5y)^2$.`,
      errors: [
        {
          slug: 'quen-2ab',
          label: 'Quên hạng tử 2ab',
          wrongExample: r`$(2x + 3)^2 = 4x^2 + 9$`,
          tip: r`$(a + b)^2 = a^2 + 2ab + b^2$, thử $a = b = 1$: $4 = 1 + 2 + 1$; đúng là $4x^2 + 12x + 9$.`,
        },
        {
          slug: 'sai-dau-binh-phuong-hieu',
          label: 'Sai dấu ở bình phương của một hiệu',
          wrongExample: r`$(x - 5y)^2 = x^2 - 10xy - 25y^2$`,
          tip: r`Chỉ hạng tử $2ab$ mang dấu trừ, $b^2$ luôn dương: $x^2 - 10xy + 25y^2$.`,
        },
        {
          slug: 'quen-binh-phuong-he-so',
          label: 'Quên bình phương hệ số',
          wrongExample: r`$(2x + 3)^2 = 2x^2 + 12x + 9$`,
          tip: r`$(2x)^2 = 2^2 \cdot x^2 = 4x^2$: lũy thừa cả hệ số lẫn biến.`,
        },
      ],
    },
    {
      slug: 'hieu-hai-binh-phuong',
      title: 'Dùng hằng đẳng thức hiệu hai bình phương',
      description: r`Dùng $a^2 - b^2 = (a - b)(a + b)$ theo cả hai chiều: khai triển tích và viết hiệu thành tích.`,
      examplePattern: r`Khai triển $(3x - 2)(3x + 2)$; viết $x^2 - 16$ thành tích.`,
      errors: [
        {
          slug: 'nham-thanh-binh-phuong-hieu',
          label: 'Nhầm (a − b)(a + b) với (a − b)²',
          wrongExample: r`$(3x - 2)(3x + 2) = 9x^2 - 12x + 4$`,
          tip: r`Tích của tổng và hiệu là hiệu hai bình phương: $(3x)^2 - 2^2 = 9x^2 - 4$.`,
        },
        {
          slug: 'ra-tong-binh-phuong',
          label: 'Viết thành tổng hai bình phương',
          wrongExample: r`$(3x - 2)(3x + 2) = 9x^2 + 4$`,
          tip: r`Hai tích chéo $6x$ và $-6x$ triệt tiêu, còn $-2 \cdot 2 = -4$: kết quả $9x^2 - 4$.`,
        },
      ],
    },
    {
      slug: 'lap-phuong-tong-hieu',
      title: 'Khai triển lập phương của một tổng, một hiệu',
      description: r`Dùng $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$ và $(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3$.`,
      examplePattern: r`Khai triển $(x + 2)^3$ và $(2x - 1)^3$.`,
      errors: [
        {
          slug: 'nham-voi-tong-lap-phuong',
          label: 'Nhầm (a + b)³ với a³ + b³',
          wrongExample: r`$(x + 2)^3 = x^3 + 8$`,
          tip: r`$(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$: $(x + 2)^3 = x^3 + 6x^2 + 12x + 8$.`,
        },
        {
          slug: 'sai-dau-lap-phuong-hieu',
          label: 'Sai dấu ở lập phương của một hiệu',
          wrongExample: r`$(2x - 1)^3 = 8x^3 - 12x^2 - 6x - 1$`,
          tip: r`Dấu xen kẽ cộng, trừ: $(2x - 1)^3 = 8x^3 - 12x^2 + 6x - 1$.`,
        },
        {
          slug: 'quen-lap-phuong-he-so',
          label: 'Quên lũy thừa hóa hệ số',
          wrongExample: r`$(3a)^3 = 3a^3$`,
          tip: r`$(3a)^3 = 3^3 \cdot a^3 = 27a^3$: lũy thừa cả hệ số lẫn biến.`,
        },
      ],
    },
    {
      slug: 'tong-hieu-lap-phuong',
      title: 'Dùng hằng đẳng thức tổng, hiệu hai lập phương',
      description: r`Dùng $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$ và $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$.`,
      examplePattern: r`Viết $x^3 + 27$ và $8x^3 - 1$ dưới dạng tích.`,
      errors: [
        {
          slug: 'sai-dau-binh-phuong-thieu',
          label: 'Sai dấu trong bình phương thiếu',
          wrongExample: r`$x^3 + 27 = (x + 3)(x^2 + 3x + 9)$`,
          tip: r`Tổng hai lập phương đi với dấu trừ ở giữa: $(x + 3)(x^2 - 3x + 9)$; nhân lại để thử.`,
        },
        {
          slug: 'nham-voi-lap-phuong-hieu',
          label: 'Nhầm a³ − b³ với (a − b)³',
          wrongExample: r`$8x^3 - 1 = (2x - 1)^3$`,
          tip: r`$a^3 - b^3 = (a - b)(a^2 + ab + b^2)$: $8x^3 - 1 = (2x - 1)(4x^2 + 2x + 1)$.`,
        },
      ],
    },
    {
      slug: 'viet-nguoc',
      title: 'Viết biểu thức thành bình phương của một tổng hoặc một hiệu',
      description: r`Nhận ra dạng $a^2 \pm 2ab + b^2$ để viết gọn thành $(a \pm b)^2$.`,
      examplePattern: r`Viết $x^2 - 6x + 9$ và $4x^2 + 4xy + y^2$ dưới dạng bình phương.`,
      errors: [
        {
          slug: 'khong-tim-b',
          label: 'Không tìm đúng b từ hạng tử b²',
          wrongExample: r`$x^2 - 6x + 9 = (x - 9)^2$`,
          tip: r`$b^2 = 9$ nên $b = 3$, kiểm tra $2 \cdot x \cdot 3 = 6x$: $(x - 3)^2$.`,
        },
        {
          slug: 'sai-dau-khi-viet-nguoc',
          label: 'Chọn sai dấu khi viết ngược',
          wrongExample: r`$x^2 - 6x + 9 = (x + 3)^2$`,
          tip: r`Hạng tử $2ab$ mang dấu trừ nên là bình phương của một hiệu: $(x - 3)^2$.`,
        },
      ],
    },
    {
      slug: 'tinh-nhanh',
      title: 'Tính nhanh giá trị biểu thức số nhờ hằng đẳng thức',
      description: r`Viết các số dưới dạng $100 \pm a$ hoặc nhận ra hiệu hai bình phương để tính nhẩm.`,
      examplePattern: r`Tính nhanh $101^2$ và $98 \cdot 102$.`,
      errors: [
        {
          slug: 'quen-2ab-khi-tinh',
          label: 'Quên 2ab khi tính bình phương',
          wrongExample: r`$101^2 = 100^2 + 1^2 = 10\,001$`,
          tip: r`Thêm $2 \cdot 100 \cdot 1$: $101^2 = 10\,000 + 200 + 1 = 10\,201$.`,
        },
        {
          slug: 'nham-thanh-binh-phuong',
          label: 'Coi tích của hai số đối xứng quanh 100 là 100²',
          wrongExample: r`$98 \cdot 102 = 100^2 = 10\,000$`,
          tip: r`$(100 - 2)(100 + 2) = 100^2 - 2^2 = 9\,996$.`,
        },
      ],
    },
    {
      slug: 'rut-gon-bieu-thuc',
      title: 'Rút gọn biểu thức chứa nhiều hằng đẳng thức',
      description: r`Khai triển từng hằng đẳng thức, đặt kết quả trong ngoặc khi có dấu trừ phía trước, rồi thu gọn.`,
      examplePattern: r`Rút gọn $(x + 2)^2 - (x - 2)(x + 2)$.`,
      errors: [
        {
          slug: 'tru-khong-ngoac',
          label: 'Trừ một tích mà không đặt kết quả trong ngoặc',
          wrongExample: r`$(x + 2)^2 - (x - 2)(x + 2) = x^2 + 4x + 4 - x^2 - 4$`,
          tip: r`Viết $-(x^2 - 4) = -x^2 + 4$; kết quả là $4x + 8$.`,
        },
        {
          slug: 'khong-thuoc-hang-dang-thuc',
          label: 'Không thuộc bảy hằng đẳng thức nên khai triển sai',
          wrongExample: r`$(x + 2)^2 = x^2 + 2x + 4$`,
          tip: r`Viết lại bảy hằng đẳng thức đầu buổi và thử bằng số: $x = 1$ cho $9 \neq 7$; đúng là $x^2 + 4x + 4$.`,
        },
      ],
    },
  ],
}
