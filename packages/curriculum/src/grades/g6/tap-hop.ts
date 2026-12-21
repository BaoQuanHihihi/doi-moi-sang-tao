import type { TopicDef } from '../../types'

const r = String.raw

export const tapHop: TopicDef = {
  slug: 'tap-hop',
  title: 'Tập hợp',
  skills: [
    {
      slug: 'ki-hieu-thuoc',
      title: 'Dùng kí hiệu ∈, ∉ cho phần tử và tập hợp',
      description: r`Xác định một phần tử thuộc hay không thuộc một tập hợp và viết đúng kí hiệu $\in$, $\notin$.`,
      examplePattern: r`Cho $A = \{2; 4; 6\}$. Điền kí hiệu $\in$ hoặc $\notin$ vào chỗ trống: $4 \ldots A$, $5 \ldots A$.`,
      errors: [
        {
          slug: 'nham-ki-hieu-thuoc',
          label: 'Viết ngược kí hiệu ∈ và ∉',
          wrongExample: r`$A = \{2; 4; 6\}$ nên $5 \in A$`,
          tip: r`Cho em đọc to: “$5$ có nằm trong danh sách $2; 4; 6$ không?”. Không có thì viết $\notin$.`,
        },
        {
          slug: 'dat-phan-tu-trong-ngoac',
          label: 'Đặt phần tử trong dấu ngoặc nhọn khi dùng ∈',
          wrongExample: r`$\{4\} \in A$`,
          tip: r`Kí hiệu $\in$ nối một phần tử với một tập hợp: viết $4 \in A$, không bọc $4$ trong ngoặc nhọn.`,
        },
      ],
    },
    {
      slug: 'liet-ke-phan-tu',
      title: 'Viết tập hợp bằng cách liệt kê các phần tử',
      description: r`Liệt kê đúng, đủ, không lặp các phần tử của tập hợp cho bởi tính chất đặc trưng; ngăn cách các phần tử bằng dấu “;”.`,
      examplePattern: r`Viết tập hợp $B = \{x \in \mathbb{N} \mid 3 < x \leq 7\}$ bằng cách liệt kê các phần tử.`,
      errors: [
        {
          slug: 'nham-dau-mut',
          label: 'Lấy hoặc bỏ sai phần tử ở đầu mút (nhầm < với ≤)',
          wrongExample: r`$\{x \in \mathbb{N} \mid 3 < x \leq 7\} = \{3; 4; 5; 6; 7\}$`,
          tip: r`Thử từng đầu mút: $3 < 3$ sai nên bỏ $3$; $7 \leq 7$ đúng nên giữ $7$.`,
        },
        {
          slug: 'lap-phan-tu',
          label: 'Viết một phần tử nhiều lần',
          wrongExample: r`Tập hợp các chữ cái trong cụm từ “NHA TRANG”: $\{N; H; A; T; R; A; N; G\}$`,
          tip: r`Mỗi phần tử chỉ viết một lần; gạch chữ đã viết trước khi viết chữ tiếp theo: $\{N; H; A; T; R; G\}$.`,
        },
        {
          slug: 'nham-n-va-n-sao',
          label: 'Nhầm tập N với N* (quên hoặc thừa số 0)',
          wrongExample: r`$\{x \in \mathbb{N}^* \mid x < 4\} = \{0; 1; 2; 3\}$`,
          tip: r`$\mathbb{N}^*$ là tập số tự nhiên khác $0$; hỏi em số $0$ có được vào tập này không.`,
        },
      ],
    },
    {
      slug: 'tinh-chat-dac-trung',
      title: 'Viết tập hợp bằng cách chỉ ra tính chất đặc trưng',
      description: r`Từ một tập hợp cho bằng liệt kê, chỉ ra tính chất chung của các phần tử, kèm đủ điều kiện giới hạn.`,
      examplePattern: r`Viết tập hợp $C = \{1; 3; 5; 7; 9\}$ bằng cách chỉ ra tính chất đặc trưng của các phần tử.`,
      errors: [
        {
          slug: 'thieu-dieu-kien-gioi-han',
          label: 'Thiếu điều kiện giới hạn nên tập hợp có thêm phần tử',
          wrongExample: r`$C = \{x \mid x$ là số tự nhiên lẻ$\}$`,
          tip: r`Kiểm tra ngược: số lẻ $11$ có thuộc $C$ không? Cần thêm điều kiện $x < 10$.`,
        },
        {
          slug: 'sai-dieu-kien-chan-tren',
          label: 'Chọn sai dấu < hay ≤ làm mất phần tử cuối',
          wrongExample: r`$C = \{x \mid x$ là số tự nhiên lẻ, $x < 9\}$`,
          tip: r`Thử phần tử lớn nhất: $9 < 9$ sai nên phải viết $x < 10$ hoặc $x \leq 9$.`,
        },
      ],
    },
    {
      slug: 'dem-phan-tu',
      title: 'Đếm số phần tử của một tập hợp',
      description: r`Đếm số phần tử của tập hợp hữu hạn cho bởi liệt kê hoặc tính chất đặc trưng, kể cả dãy số cách đều.`,
      examplePattern: r`Tập hợp $D = \{x \in \mathbb{N} \mid 10 \leq x \leq 30\}$ có bao nhiêu phần tử?`,
      errors: [
        {
          slug: 'quen-cong-mot',
          label: 'Lấy hiệu hai đầu mút mà quên cộng 1',
          wrongExample: r`$D$ có $30 - 10 = 20$ phần tử`,
          tip: r`Thử với tập nhỏ $\{1; 2; 3\}$: $3 - 1 = 2$ nhưng có $3$ phần tử, nên phải cộng thêm $1$.`,
        },
        {
          slug: 'dem-cach-deu-sai',
          label: 'Đếm dãy cách đều mà không chia cho khoảng cách',
          wrongExample: r`Số các số chẵn từ $10$ đến $30$ là $30 - 10 + 1 = 21$`,
          tip: r`Dãy cách đều: (số cuối − số đầu) : khoảng cách + 1, tức $(30 - 10) : 2 + 1 = 11$ số.`,
        },
      ],
    },
  ],
}
