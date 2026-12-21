import type { TopicDef } from '../../types'

const r = String.raw

/** Lớp 7 chỉ dừng ở biểu thức đại số; đơn thức, đa thức nhiều biến học ở lớp 8. */
export const bieuThucDaiSo: TopicDef = {
  slug: 'bieu-thuc-dai-so',
  title: 'Biểu thức đại số',
  skills: [
    {
      slug: 'viet-bieu-thuc',
      title: 'Viết biểu thức đại số từ lời mô tả',
      description: r`Chuyển lời văn thành biểu thức đại số: tổng, hiệu, tích, thương, bình phương; đặt dấu ngoặc đúng chỗ.`,
      examplePattern: r`Viết biểu thức đại số biểu thị: bình phương của tổng hai số $x$ và $y$; tổng các bình phương của $x$ và $y$.`,
      errors: [
        {
          slug: 'binh-phuong-tong-va-tong-binh-phuong',
          label: 'Nhầm bình phương của tổng với tổng các bình phương',
          wrongExample: r`Bình phương của tổng $x$ và $y$: $x^2 + y^2$`,
          tip: r`“Bình phương của tổng”: cộng trước rồi mới bình phương, $(x + y)^2$; còn $x^2 + y^2$ là tổng các bình phương.`,
        },
        {
          slug: 'thieu-ngoac',
          label: 'Thiếu dấu ngoặc khi nhân với một tổng',
          wrongExample: r`Gấp $3$ lần tổng của $a$ và $5$: $3a + 5$`,
          tip: r`Nhân với cả tổng thì phải có ngoặc: $3(a + 5)$.`,
        },
      ],
    },
    {
      slug: 'tinh-gia-tri',
      title: 'Tính giá trị của biểu thức đại số',
      description: r`Thay giá trị của biến (kể cả số âm, phân số) vào biểu thức rồi tính đúng thứ tự phép tính.`,
      examplePattern: r`Tính giá trị của $2x^2 - 3xy + 1$ tại $x = -1$, $y = 2$.`,
      errors: [
        {
          slug: 'thay-so-am-khong-ngoac',
          label: 'Thay số âm mà không đặt trong ngoặc',
          wrongExample: r`$2x^2$ tại $x = -1$: $2 \cdot -1^2 = -2$`,
          tip: r`Thay số âm phải có ngoặc: $2 \cdot (-1)^2 = 2 \cdot 1 = 2$.`,
        },
        {
          slug: 'ghep-chu-so',
          label: 'Hiểu tích hệ số với biến là ghép chữ số',
          wrongExample: r`$2x$ tại $x = 3$ bằng $23$`,
          tip: r`$2x$ nghĩa là $2 \cdot x$: tại $x = 3$ thì $2x = 6$.`,
        },
        {
          slug: 'binh-phuong-ca-he-so',
          label: 'Bình phương cả hệ số',
          wrongExample: r`$2x^2$ tại $x = 3$: $(2 \cdot 3)^2 = 36$`,
          tip: r`Số mũ chỉ gắn với $x$: $2x^2 = 2 \cdot 3^2 = 18$.`,
        },
      ],
    },
    {
      slug: 'thu-gon-bieu-thuc',
      title: 'Thu gọn biểu thức đại số bằng tính chất của phép toán',
      description: r`Dùng tính chất phân phối, giao hoán, kết hợp và quy tắc dấu ngoặc để thu gọn biểu thức có một hoặc hai biến.`,
      examplePattern: r`Thu gọn biểu thức $2(x + 3y) - 3(x - y)$.`,
      errors: [
        {
          slug: 'nhan-phan-phoi-thieu',
          label: 'Chỉ nhân với số hạng đầu trong ngoặc',
          wrongExample: r`$2(x + 3y) = 2x + 3y$`,
          tip: r`Nhân với mọi số hạng trong ngoặc: $2(x + 3y) = 2x + 6y$.`,
        },
        {
          slug: 'dau-tru-truoc-ngoac',
          label: 'Quên đổi dấu khi phá ngoặc có dấu trừ',
          wrongExample: r`$-3(x - y) = -3x - 3y$`,
          tip: r`$(-3) \cdot (-y) = 3y$ nên $-3(x - y) = -3x + 3y$; cả biểu thức thu gọn được $-x + 9y$.`,
        },
        {
          slug: 'cong-khac-bien',
          label: 'Cộng các số hạng chứa biến khác nhau',
          wrongExample: r`$2x + 6y = 8xy$`,
          tip: r`Chỉ gộp các số hạng có cùng phần biến; $2x + 6y$ không gộp được nữa.`,
        },
      ],
    },
    {
      slug: 'bieu-thuc-thuc-te',
      title: 'Lập biểu thức đại số biểu thị đại lượng trong thực tế',
      description: r`Lập biểu thức tính chu vi, diện tích, số tiền, quãng đường theo các biến cho trước rồi tính giá trị khi biết số liệu cụ thể.`,
      examplePattern: r`Hình chữ nhật có chiều rộng $x$ cm, chiều dài hơn chiều rộng $3$ cm. Viết biểu thức tính chu vi và tính chu vi khi $x = 5$.`,
      errors: [
        {
          slug: 'chu-vi-thieu-nhan-2',
          label: 'Quên nhân 2 khi viết biểu thức chu vi',
          wrongExample: r`Chu vi là $x + (x + 3) = 2x + 3$`,
          tip: r`Chu vi hình chữ nhật gồm hai chiều dài và hai chiều rộng: $2(x + x + 3) = 4x + 6$.`,
        },
        {
          slug: 'hon-thanh-gap',
          label: 'Hiểu “hơn” thành “gấp”',
          wrongExample: r`Chiều dài hơn chiều rộng $3$ cm nên chiều dài là $3x$`,
          tip: r`“Hơn $3$” là cộng thêm $3$: $x + 3$; “gấp $3$ lần” mới là $3x$.`,
        },
      ],
    },
  ],
}
