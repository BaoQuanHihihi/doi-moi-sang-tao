import type { TopicDef } from '../../types'

const r = String.raw

export const daThuc: TopicDef = {
  slug: 'da-thuc',
  title: 'Đơn thức và đa thức nhiều biến',
  skills: [
    {
      slug: 'don-thuc',
      title: 'Thu gọn đơn thức, tìm hệ số và bậc',
      description: r`Thu gọn đơn thức nhiều biến; xác định hệ số, phần biến và bậc (tổng số mũ của các biến).`,
      examplePattern: r`Thu gọn đơn thức $-3x^2y \cdot 2xy^3$ rồi tìm hệ số và bậc của nó.`,
      errors: [
        {
          slug: 'khong-cong-so-mu',
          label: 'Không cộng số mũ khi nhân các lũy thừa cùng biến',
          wrongExample: r`$-3x^2y \cdot 2xy^3 = -6x^2y^3$`,
          tip: r`Nhân lũy thừa cùng biến thì cộng số mũ: $x^{2 + 1}y^{1 + 3}$, nên kết quả là $-6x^3y^4$.`,
        },
        {
          slug: 'bac-la-so-mu-lon-nhat',
          label: 'Lấy số mũ lớn nhất làm bậc của đơn thức',
          wrongExample: r`$-6x^3y^4$ có bậc $4$`,
          tip: r`Bậc của đơn thức là tổng số mũ của các biến: $3 + 4 = 7$.`,
        },
      ],
    },
    {
      slug: 'don-thuc-dong-dang',
      title: 'Cộng, trừ các đơn thức đồng dạng',
      description: r`Nhận biết đơn thức đồng dạng (cùng phần biến) và cộng, trừ chúng bằng cách cộng, trừ hệ số.`,
      examplePattern: r`Tính $5x^2y - 7x^2y + x^2y$.`,
      errors: [
        {
          slug: 'nham-dong-dang',
          label: 'Gộp hai đơn thức không đồng dạng',
          wrongExample: r`$3x^2y + 2xy^2 = 5x^3y^3$`,
          tip: r`$x^2y$ và $xy^2$ có phần biến khác nhau nên không đồng dạng, giữ nguyên tổng $3x^2y + 2xy^2$.`,
        },
        {
          slug: 'cong-ca-so-mu',
          label: 'Cộng cả số mũ khi cộng đơn thức đồng dạng',
          wrongExample: r`$5x^2y + 2x^2y = 7x^4y^2$`,
          tip: r`Chỉ cộng hệ số, phần biến giữ nguyên: $7x^2y$.`,
        },
      ],
    },
    {
      slug: 'bac-da-thuc',
      title: 'Thu gọn đa thức và tìm bậc của đa thức',
      description: r`Thu gọn đa thức nhiều biến rồi tìm bậc: bậc cao nhất trong các bậc của hạng tử sau khi thu gọn.`,
      examplePattern: r`Thu gọn và tìm bậc của $P = x^2y + 3xy^3 - x^2y + 2x - 5$.`,
      errors: [
        {
          slug: 'bac-hang-tu-dau',
          label: 'Lấy bậc của hạng tử viết đầu tiên',
          wrongExample: r`$P = 2x + 3xy^3 - 5$ có bậc $1$`,
          tip: r`Bậc của đa thức là bậc cao nhất của các hạng tử: $3xy^3$ có bậc $4$ nên $P$ có bậc $4$.`,
        },
        {
          slug: 'cong-bac-cac-hang-tu',
          label: 'Cộng bậc của các hạng tử với nhau',
          wrongExample: r`$3xy^3 + 2x - 5$ có bậc $4 + 1 = 5$`,
          tip: r`Không cộng bậc các hạng tử; chọn bậc lớn nhất, ở đây là $4$.`,
        },
      ],
    },
    {
      slug: 'cong-tru',
      title: 'Cộng, trừ hai đa thức nhiều biến',
      description: r`Bỏ ngoặc đúng quy tắc dấu, nhóm các hạng tử đồng dạng rồi thu gọn.`,
      examplePattern: r`Cho $A = x^2 - 2xy + y^2$ và $B = 2x^2 + xy - 3y^2$. Tính $A - B$.`,
      errors: [
        {
          slug: 'khong-doi-dau-ngoac',
          label: 'Không đổi dấu hết các hạng tử của đa thức bị trừ',
          wrongExample: r`$A - B = x^2 - 2xy + y^2 - 2x^2 + xy - 3y^2$`,
          tip: r`Đổi dấu mọi hạng tử của $B$: $-2x^2 - xy + 3y^2$; kết quả $A - B = -x^2 - 3xy + 4y^2$.`,
        },
        {
          slug: 'gop-khac-phan-bien',
          label: 'Gộp các hạng tử khác phần biến',
          wrongExample: r`$x^2 + 2x^2 - 3y^2 = 0$`,
          tip: r`$x^2$ và $y^2$ khác phần biến: $x^2 + 2x^2 = 3x^2$, còn $-3y^2$ giữ nguyên.`,
        },
      ],
    },
    {
      slug: 'nhan-da-thuc',
      title: 'Nhân đơn thức với đa thức, nhân hai đa thức',
      description: r`Nhân mỗi hạng tử của đa thức này với từng hạng tử của đa thức kia, chú ý dấu, rồi thu gọn.`,
      examplePattern: r`Tính $(x - 2y)(x^2 + 2xy - y^2)$.`,
      errors: [
        {
          slug: 'bo-sot-tich',
          label: 'Bỏ sót tích của một cặp hạng tử',
          wrongExample: r`$(x - 2y)(x + y) = x^2 - 2y^2$`,
          tip: r`Nhân đủ $4$ tích: $x^2 + xy - 2xy - 2y^2 = x^2 - xy - 2y^2$.`,
        },
        {
          slug: 'sai-dau-tich',
          label: 'Sai dấu khi nhân hai hạng tử âm',
          wrongExample: r`$(-2y) \cdot (-y^2) = -2y^3$`,
          tip: r`Âm nhân âm ra dương: $(-2y) \cdot (-y^2) = 2y^3$.`,
        },
      ],
    },
    {
      slug: 'chia-cho-don-thuc',
      title: 'Chia đa thức cho đơn thức',
      description: r`Chia đơn thức cho đơn thức (chia hệ số, trừ số mũ từng biến); chia từng hạng tử của đa thức cho đơn thức trong trường hợp chia hết.`,
      examplePattern: r`Tính $(6x^3y^2 - 9x^2y^3 + 3x^2y) : 3x^2y$.`,
      errors: [
        {
          slug: 'quen-thuong-bang-1',
          label: 'Bỏ mất hạng tử có thương bằng 1',
          wrongExample: r`$(6x^3y^2 - 9x^2y^3 + 3x^2y) : 3x^2y = 2xy - 3y^2$`,
          tip: r`$3x^2y : 3x^2y = 1$ nên phải thêm $1$: kết quả $2xy - 3y^2 + 1$.`,
        },
        {
          slug: 'chia-so-mu',
          label: 'Chia số mũ thay vì trừ số mũ',
          wrongExample: r`$6x^4y^2 : 3x^2y = 2x^2y^2$`,
          tip: r`Trừ số mũ từng biến: $x^{4 - 2}y^{2 - 1}$, nên kết quả là $2x^2y$.`,
        },
      ],
    },
    {
      slug: 'gia-tri-da-thuc',
      title: 'Tính giá trị của đa thức nhiều biến',
      description: r`Thu gọn (nếu cần) rồi thay giá trị các biến, chú ý đặt số âm trong ngoặc.`,
      examplePattern: r`Tính giá trị của $x^2 - 2xy + y^2$ tại $x = 3$, $y = -1$.`,
      errors: [
        {
          slug: 'sai-dau-tich-so-am',
          label: 'Sai dấu khi nhân với số âm',
          wrongExample: r`$-2xy = -2 \cdot 3 \cdot (-1) = -6$`,
          tip: r`Có hai thừa số âm nên tích dương: $-2 \cdot 3 \cdot (-1) = 6$; giá trị biểu thức là $9 + 6 + 1 = 16$.`,
        },
        {
          slug: 'binh-phuong-so-am',
          label: 'Bình phương số âm ra số âm',
          wrongExample: r`$y^2$ tại $y = -1$ bằng $-1$`,
          tip: r`$(-1)^2 = (-1) \cdot (-1) = 1$; bình phương luôn không âm.`,
        },
      ],
    },
  ],
}
