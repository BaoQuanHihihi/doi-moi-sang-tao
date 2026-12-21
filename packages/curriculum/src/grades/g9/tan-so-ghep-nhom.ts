import type { TopicDef } from '../../types'

const r = String.raw

export const tanSoGhepNhom: TopicDef = {
  slug: 'tan-so-ghep-nhom',
  title: 'Tần số, tần số tương đối và dữ liệu ghép nhóm',
  skills: [
    {
      slug: 'bang-tan-so',
      title: 'Lập bảng tần số',
      description: r`Đếm số lần xuất hiện của mỗi giá trị trong mẫu dữ liệu để lập bảng tần số; kiểm tra tổng tần số bằng số dữ liệu.`,
      examplePattern: r`Điểm kiểm tra của $20$ học sinh được ghi lại. Lập bảng tần số và cho biết điểm nào có tần số lớn nhất.`,
      errors: [
        {
          slug: 'tong-tan-so-sai',
          label: 'Tổng tần số khác số dữ liệu',
          wrongExample: r`Tổng các tần số trong bảng là $19$ trong khi có $20$ học sinh`,
          tip: r`Tổng tần số phải bằng số dữ liệu; đếm lại bằng cách gạch từng giá trị đã đếm.`,
        },
        {
          slug: 'nham-gia-tri-voi-tan-so',
          label: 'Nhầm giá trị với tần số',
          wrongExample: r`Điểm $8$ xuất hiện $5$ lần nhưng ghi tần số của điểm $8$ là $8$`,
          tip: r`Tần số là số lần xuất hiện: điểm $8$ có tần số $5$.`,
        },
      ],
    },
    {
      slug: 'tan-so-tuong-doi',
      title: 'Tính tần số tương đối và lập bảng tần số tương đối',
      description: r`Tần số tương đối của một giá trị bằng tần số chia cho số dữ liệu, thường viết dạng phần trăm; tổng các tần số tương đối là $100\%$.`,
      examplePattern: r`Trong $40$ học sinh có $12$ bạn đi học bằng xe đạp. Tính tần số tương đối của nhóm đi xe đạp.`,
      errors: [
        {
          slug: 'chia-nguoc',
          label: 'Chia số dữ liệu cho tần số',
          wrongExample: r`$\frac{40}{12} \approx 333\%$`,
          tip: r`Tần số chia cho tổng: $\frac{12}{40} = 30\%$; tần số tương đối không vượt quá $100\%$.`,
        },
        {
          slug: 'tong-khac-100',
          label: 'Không kiểm tra tổng các tần số tương đối',
          wrongExample: r`Bảng có $30\%$, $45\%$, $20\%$ (tổng $95\%$) vẫn dùng để vẽ biểu đồ`,
          tip: r`Tổng các tần số tương đối phải bằng $100\%$ (có thể lệch rất nhỏ do làm tròn); kiểm tra lại số liệu.`,
        },
      ],
    },
    {
      slug: 'bieu-do-tan-so-tuong-doi',
      title: 'Vẽ và đọc biểu đồ tần số tương đối',
      description: r`Biểu diễn bảng tần số tương đối bằng biểu đồ cột hoặc hình quạt tròn ($1\%$ ứng với $3{,}6^\circ$); đọc tỉ lệ và suy ra số lượng.`,
      examplePattern: r`Một nhóm có tần số tương đối $25\%$. Trên biểu đồ hình quạt tròn, hình quạt của nhóm này có góc ở tâm bao nhiêu độ?`,
      errors: [
        {
          slug: 'phan-tram-la-do',
          label: 'Lấy số phần trăm làm số đo góc',
          wrongExample: r`Nhóm chiếm $25\%$ ứng với hình quạt $25^\circ$`,
          tip: r`Cả hình tròn $360^\circ$ ứng với $100\%$: $25\% \cdot 360^\circ = 90^\circ$.`,
        },
        {
          slug: 'doc-ti-le-thanh-so-luong',
          label: 'Đọc tần số tương đối thành số lượng',
          wrongExample: r`Cột ghi $12\%$ trên biểu đồ tần số tương đối được đọc là $12$ học sinh`,
          tip: r`Biểu đồ tần số tương đối cho tỉ lệ; số học sinh bằng $12\%$ nhân với tổng số học sinh.`,
        },
      ],
    },
    {
      slug: 'ghep-nhom',
      title: 'Lập bảng tần số ghép nhóm',
      description: r`Chia dữ liệu thành các nhóm dạng nửa khoảng $[a; b)$ không giao nhau, đếm tần số và tần số tương đối của từng nhóm.`,
      examplePattern: r`Chiều cao (cm) của $30$ học sinh được ghép thành các nhóm $[150; 155)$, $[155; 160)$, $[160; 165)$, $[165; 170)$. Giá trị $155$ thuộc nhóm nào? Lập bảng tần số ghép nhóm.`,
      errors: [
        {
          slug: 'dau-mut-sai-nhom',
          label: 'Xếp giá trị ở đầu mút phải vào nhóm',
          wrongExample: r`Giá trị $155$ thuộc nhóm $[150; 155)$`,
          tip: r`Nửa khoảng $[150; 155)$ không chứa $155$; giá trị $155$ thuộc nhóm $[155; 160)$.`,
        },
        {
          slug: 'nhom-chong-lan',
          label: 'Chia nhóm chồng lấn nhau',
          wrongExample: r`Chia nhóm $[150; 155]$ và $[155; 160]$`,
          tip: r`Dùng nửa khoảng $[150; 155)$, $[155; 160)$ để mỗi giá trị thuộc đúng một nhóm.`,
        },
      ],
    },
    {
      slug: 'doc-bieu-do-ghep-nhom',
      title: 'Đọc và phân tích biểu đồ tần số ghép nhóm',
      description: r`Đọc tần số (tần số tương đối) của các nhóm trên biểu đồ cột ghép nhóm; tính tỉ lệ dữ liệu thỏa một điều kiện bằng cách cộng các nhóm phù hợp.`,
      examplePattern: r`Biểu đồ tần số ghép nhóm cho thời gian tự học (phút) của $40$ học sinh. Bao nhiêu phần trăm học sinh tự học từ $60$ phút trở lên?`,
      errors: [
        {
          slug: 'chi-lay-mot-nhom',
          label: 'Chỉ lấy một nhóm khi điều kiện gồm nhiều nhóm',
          wrongExample: r`Chỉ lấy nhóm $[60; 90)$ mà bỏ nhóm $[90; 120)$`,
          tip: r`“Từ $60$ phút trở lên” gồm mọi nhóm bắt đầu từ $60$ trở đi: cộng tần số các nhóm đó.`,
        },
        {
          slug: 'chia-sai-tong',
          label: 'Chia cho phần còn lại thay vì tổng số',
          wrongExample: r`Tỉ lệ là $\frac{12}{28}$ (chia cho số học sinh tự học dưới $60$ phút)`,
          tip: r`Chia cho tổng số học sinh: $\frac{12}{40} = 30\%$.`,
        },
      ],
    },
  ],
}
