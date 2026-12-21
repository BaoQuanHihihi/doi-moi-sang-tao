import type { TopicDef } from '../../types'

const r = String.raw

export const phanTichNhanTu: TopicDef = {
  slug: 'phan-tich-nhan-tu',
  title: 'Phân tích đa thức thành nhân tử',
  skills: [
    {
      slug: 'dat-nhan-tu-chung',
      title: 'Phân tích thành nhân tử bằng cách đặt nhân tử chung',
      description: r`Tìm nhân tử chung lớn nhất (hệ số và biến), kể cả khi phải đổi dấu để xuất hiện nhân tử chung như $1 - y = -(y - 1)$.`,
      examplePattern: r`Phân tích $6x^2y - 9xy^2$ và $x(y - 1) - 2(1 - y)$ thành nhân tử.`,
      errors: [
        {
          slug: 'mat-so-1',
          label: 'Bỏ mất số 1 khi đặt nhân tử chung',
          wrongExample: r`$4x^2 - 2x = 2x \cdot 2x$`,
          tip: r`$2x : 2x = 1$ nên còn lại $1$: $4x^2 - 2x = 2x(2x - 1)$; nhân lại để thử.`,
        },
        {
          slug: 'chua-lay-het-nhan-tu-chung',
          label: 'Chưa lấy hết nhân tử chung',
          wrongExample: r`$6x^2y - 9xy^2 = 3(2x^2y - 3xy^2)$`,
          tip: r`Trong ngoặc vẫn còn $xy$ chung: $6x^2y - 9xy^2 = 3xy(2x - 3y)$.`,
        },
        {
          slug: 'doi-dau-sai',
          label: 'Đổi dấu sai khi tạo nhân tử chung',
          wrongExample: r`$x(y - 1) - 2(1 - y) = (y - 1)(x - 2)$`,
          tip: r`$-2(1 - y) = 2(y - 1)$ nên kết quả là $(y - 1)(x + 2)$.`,
        },
      ],
    },
    {
      slug: 'dung-hang-dang-thuc',
      title: 'Phân tích thành nhân tử bằng hằng đẳng thức',
      description: r`Nhận ra các dạng $a^2 - b^2$, $a^2 \pm 2ab + b^2$, $a^3 \pm b^3$ để viết thành tích.`,
      examplePattern: r`Phân tích $x^2 - 9$; $4x^2 - 4x + 1$; $x^3 - 8$ thành nhân tử.`,
      errors: [
        {
          slug: 'hieu-thanh-binh-phuong',
          label: 'Viết hiệu hai bình phương thành bình phương của hiệu',
          wrongExample: r`$x^2 - 9 = (x - 3)^2$`,
          tip: r`$a^2 - b^2 = (a - b)(a + b)$: $x^2 - 9 = (x - 3)(x + 3)$.`,
        },
        {
          slug: 'khong-nhan-ra-dang',
          label: 'Không nhận ra hằng đẳng thức khi dùng ngược',
          wrongExample: r`$4x^2 - 4x + 1$ không phân tích được`,
          tip: r`Thấy $4x^2 = (2x)^2$, $1 = 1^2$, $4x = 2 \cdot 2x \cdot 1$ nên $4x^2 - 4x + 1 = (2x - 1)^2$.`,
        },
      ],
    },
    {
      slug: 'nhom-hang-tu',
      title: 'Phân tích thành nhân tử bằng cách nhóm hạng tử',
      description: r`Nhóm các hạng tử thích hợp để mỗi nhóm có nhân tử chung, rồi đặt nhân tử chung giữa các nhóm.`,
      examplePattern: r`Phân tích $x^2 - xy + 3x - 3y$ thành nhân tử.`,
      errors: [
        {
          slug: 'nhom-sai-dau',
          label: 'Sai dấu khi đặt dấu trừ trước nhóm',
          wrongExample: r`$x^2 - xy - 3x + 3y = x(x - y) - 3(x + y)$`,
          tip: r`$-3x + 3y = -3(x - y)$, nên kết quả là $(x - y)(x - 3)$.`,
        },
        {
          slug: 'dung-giua-chung',
          label: 'Dừng lại khi kết quả vẫn còn là một tổng',
          wrongExample: r`$x^2 - xy + 3x - 3y = x(x - y) + 3(x - y)$`,
          tip: r`Đây vẫn là tổng; đặt tiếp $(x - y)$ làm nhân tử chung: $(x - y)(x + 3)$.`,
        },
      ],
    },
    {
      slug: 'phoi-hop-phuong-phap',
      title: 'Phân tích thành nhân tử bằng cách phối hợp nhiều phương pháp',
      description: r`Kết hợp đặt nhân tử chung, nhóm hạng tử và hằng đẳng thức; phân tích đến khi không còn phân tích tiếp được.`,
      examplePattern: r`Phân tích $x^3 - 4x$ và $x^2 - 2x + 1 - y^2$ thành nhân tử.`,
      errors: [
        {
          slug: 'chua-phan-tich-het',
          label: 'Chưa phân tích hết',
          wrongExample: r`$x^3 - 4x = x(x^2 - 4)$`,
          tip: r`$x^2 - 4$ còn là hiệu hai bình phương: $x^3 - 4x = x(x - 2)(x + 2)$.`,
        },
        {
          slug: 'nhom-khong-ra-hang-dang-thuc',
          label: 'Nhóm hạng tử không tạo ra hằng đẳng thức',
          wrongExample: r`$x^2 - 2x + 1 - y^2 = x(x - 2) + (1 - y)(1 + y)$`,
          tip: r`Nhóm ba hạng tử đầu thành $(x - 1)^2$ rồi dùng hiệu hai bình phương: $(x - 1 - y)(x - 1 + y)$.`,
        },
      ],
    },
    {
      slug: 'tinh-nhanh',
      title: 'Tính nhanh giá trị biểu thức nhờ phân tích thành nhân tử',
      description: r`Phân tích biểu thức số hoặc biểu thức chứa biến thành nhân tử để tính nhẩm giá trị.`,
      examplePattern: r`Tính nhanh $37 \cdot 63 + 37 \cdot 37$ và $73^2 - 27^2$.`,
      errors: [
        {
          slug: 'trong-ngoac-la-tich',
          label: 'Viết tích thay vì tổng trong ngoặc sau khi đặt nhân tử chung',
          wrongExample: r`$37 \cdot 63 + 37 \cdot 37 = 37 \cdot (63 \cdot 37)$`,
          tip: r`Đặt $37$ ra ngoài thì trong ngoặc là tổng: $37 \cdot (63 + 37) = 3\,700$.`,
        },
        {
          slug: 'hieu-binh-phuong-thanh-binh-phuong-hieu',
          label: 'Tính hiệu hai bình phương như bình phương của hiệu',
          wrongExample: r`$73^2 - 27^2 = (73 - 27)^2 = 2\,116$`,
          tip: r`$a^2 - b^2 = (a - b)(a + b)$: $(73 - 27)(73 + 27) = 46 \cdot 100 = 4\,600$.`,
        },
      ],
    },
  ],
}
