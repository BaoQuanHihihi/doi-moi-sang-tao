import type { TopicDef } from '../../types'

const r = String.raw

export const daThucMotBien: TopicDef = {
  slug: 'da-thuc-mot-bien',
  title: 'Đa thức một biến',
  skills: [
    {
      slug: 'thu-gon-sap-xep',
      title: 'Thu gọn và sắp xếp đa thức một biến',
      description: r`Gộp các hạng tử cùng lũy thừa của biến rồi sắp xếp theo lũy thừa giảm dần (hoặc tăng dần) của biến.`,
      examplePattern: r`Thu gọn và sắp xếp theo lũy thừa giảm dần của biến: $P(x) = 3x^2 - 5 + x^3 - x^2 + 2x$.`,
      errors: [
        {
          slug: 'cong-khac-luy-thua',
          label: 'Gộp các hạng tử khác lũy thừa của biến',
          wrongExample: r`$x^3 + 3x^2 = 4x^5$`,
          tip: r`Chỉ cộng hệ số của các hạng tử cùng lũy thừa; $x^3$ và $3x^2$ để nguyên, không cộng số mũ.`,
        },
        {
          slug: 'mat-dau-khi-sap-xep',
          label: 'Đánh mất dấu của hạng tử khi sắp xếp lại',
          wrongExample: r`$3x^2 - 5 + x^3 = x^3 + 3x^2 + 5$`,
          tip: r`Mỗi hạng tử mang theo dấu đứng trước nó: $-5$ chuyển chỗ vẫn là $-5$.`,
        },
      ],
    },
    {
      slug: 'bac-va-he-so',
      title: 'Tìm bậc, hệ số cao nhất và hệ số tự do của đa thức',
      description: r`Sau khi thu gọn, xác định bậc (số mũ lớn nhất của biến), hệ số cao nhất và hệ số tự do.`,
      examplePattern: r`Tìm bậc, hệ số cao nhất, hệ số tự do của $Q(x) = 2x^3 - x^4 + 5x - 7 + x^4$.`,
      errors: [
        {
          slug: 'tim-bac-khi-chua-thu-gon',
          label: 'Tìm bậc khi chưa thu gọn đa thức',
          wrongExample: r`$Q(x) = 2x^3 - x^4 + 5x - 7 + x^4$ có bậc $4$`,
          tip: r`Thu gọn trước: $-x^4 + x^4 = 0$, còn $Q(x) = 2x^3 + 5x - 7$ nên bậc là $3$.`,
        },
        {
          slug: 'he-so-dung-dau',
          label: 'Lấy hệ số của hạng tử viết đầu tiên làm hệ số cao nhất',
          wrongExample: r`$P(x) = 5 - 3x + 2x^2$ có hệ số cao nhất là $5$`,
          tip: r`Hệ số cao nhất đi kèm lũy thừa bậc cao nhất ($2x^2$), nên là $2$; còn $5$ là hệ số tự do.`,
        },
        {
          slug: 'quen-dau-he-so',
          label: 'Bỏ dấu âm của hệ số',
          wrongExample: r`$P(x) = -x^3 + 4$ có hệ số cao nhất là $1$`,
          tip: r`$-x^3 = (-1) \cdot x^3$ nên hệ số cao nhất là $-1$.`,
        },
      ],
    },
    {
      slug: 'kiem-tra-nghiem',
      title: 'Tính giá trị của đa thức và kiểm tra một số có là nghiệm',
      description: r`Tính $P(a)$; số $a$ là nghiệm của $P(x)$ khi $P(a) = 0$.`,
      examplePattern: r`Cho $P(x) = x^2 - 3x + 2$. Trong các số $1$; $-1$; $2$, số nào là nghiệm của $P(x)$?`,
      errors: [
        {
          slug: 'nghiem-la-gia-tri',
          label: 'Nhầm nghiệm với giá trị của đa thức',
          wrongExample: r`$P(0) = 2$ nên $2$ là nghiệm của $P(x)$`,
          tip: r`Nghiệm là giá trị của $x$ làm $P(x) = 0$; thử $P(2) = 4 - 6 + 2 = 0$ nên $2$ là nghiệm.`,
        },
        {
          slug: 'sai-dau-khi-thay-so-am',
          label: 'Sai dấu khi thay số âm vào đa thức',
          wrongExample: r`$P(-1) = -1^2 - 3 \cdot (-1) + 2 = 4$`,
          tip: r`$(-1)^2 = 1$ nên $P(-1) = 1 + 3 + 2 = 6 \neq 0$; luôn đặt số âm trong ngoặc khi thay.`,
        },
      ],
    },
    {
      slug: 'tim-nghiem',
      title: 'Tìm nghiệm của đa thức bậc nhất và đa thức đơn giản',
      description: r`Tìm nghiệm của $ax + b$ ($a \neq 0$), của đa thức dạng $x(x - a)$ hoặc $x^2 - a$ ($a \geq 0$); giải thích vì sao đa thức như $x^2 + 1$ không có nghiệm.`,
      examplePattern: r`Tìm nghiệm của $2x - 6$ và $x^2 - 9$. Chứng tỏ $x^2 + 1$ không có nghiệm.`,
      errors: [
        {
          slug: 'chuyen-ve-sai-dau',
          label: 'Chuyển vế sai dấu khi tìm nghiệm',
          wrongExample: r`$2x - 6 = 0 \Rightarrow 2x = -6 \Rightarrow x = -3$`,
          tip: r`Chuyển $-6$ sang vế phải thành $6$: $x = 3$; thay lại $2 \cdot 3 - 6 = 0$.`,
        },
        {
          slug: 'thieu-nghiem-am',
          label: 'Bỏ sót nghiệm âm của đa thức x² − a',
          wrongExample: r`$x^2 - 9 = 0 \Rightarrow x = 3$`,
          tip: r`$(-3)^2 = 9$ cũng thỏa mãn: đa thức có hai nghiệm $x = 3$ và $x = -3$.`,
        },
        {
          slug: 'cho-rang-luon-co-nghiem',
          label: 'Cho rằng đa thức nào cũng có nghiệm',
          wrongExample: r`$x^2 + 1 = 0 \Rightarrow x = -1$`,
          tip: r`Thử lại: $(-1)^2 + 1 = 2$; vì $x^2 \geq 0$ nên $x^2 + 1 \geq 1$, đa thức không có nghiệm.`,
        },
      ],
    },
    {
      slug: 'cong-tru',
      title: 'Cộng, trừ hai đa thức một biến',
      description: r`Cộng, trừ đa thức theo hàng ngang (bỏ ngoặc, nhóm hạng tử cùng lũy thừa) hoặc đặt tính theo cột dọc.`,
      examplePattern: r`Cho $A(x) = 3x^3 - 2x + 1$, $B(x) = x^3 + x^2 - 2x - 4$. Tính $A(x) - B(x)$.`,
      errors: [
        {
          slug: 'chi-doi-dau-hang-tu-dau',
          label: 'Chỉ đổi dấu hạng tử đầu tiên của đa thức bị trừ',
          wrongExample: r`$A(x) - B(x) = 3x^3 - 2x + 1 - x^3 + x^2 - 2x - 4$`,
          tip: r`Đặt $B(x)$ trong ngoặc rồi đổi dấu mọi hạng tử: $-x^3 - x^2 + 2x + 4$; kết quả $2x^3 - x^2 + 5$.`,
        },
        {
          slug: 'dat-cot-lech',
          label: 'Đặt tính cột dọc lệch các hạng tử khác lũy thừa',
          wrongExample: r`Đặt $-2x$ của $A(x)$ thẳng cột với $x^2$ của $B(x)$`,
          tip: r`Sắp xếp cùng chiều và chừa chỗ cho hạng tử khuyết, ví dụ viết $A(x) = 3x^3 + 0x^2 - 2x + 1$.`,
        },
      ],
    },
    {
      slug: 'nhan-da-thuc',
      title: 'Nhân đa thức một biến',
      description: r`Nhân đơn thức với đa thức, nhân hai đa thức một biến: nhân mỗi hạng tử của đa thức này với từng hạng tử của đa thức kia rồi thu gọn.`,
      examplePattern: r`Tính $(2x - 3)(x^2 + x - 1)$.`,
      errors: [
        {
          slug: 'nhan-sai-luy-thua',
          label: 'Không cộng số mũ khi nhân hai lũy thừa của biến',
          wrongExample: r`$2x \cdot x^2 = 2x^2$`,
          tip: r`$x \cdot x^2 = x^{1 + 2} = x^3$, nên $2x \cdot x^2 = 2x^3$.`,
        },
        {
          slug: 'bo-sot-tich',
          label: 'Bỏ sót tích của một cặp hạng tử',
          wrongExample: r`$(2x - 3)(x^2 + x - 1) = 2x^3 + 2x^2 - 2x - 3$`,
          tip: r`Hai hạng tử nhân ba hạng tử phải ra đủ $6$ tích; kết quả đúng là $2x^3 - x^2 - 5x + 3$.`,
        },
        {
          slug: 'sai-dau-tich',
          label: 'Sai dấu khi nhân hai hạng tử âm',
          wrongExample: r`$(x - 2)(x - 3) = x^2 - 5x - 6$`,
          tip: r`$(-2) \cdot (-3) = 6$, nên kết quả là $x^2 - 5x + 6$.`,
        },
      ],
    },
    {
      slug: 'chia-da-thuc',
      title: 'Chia đa thức một biến',
      description: r`Chia đa thức cho đơn thức; đặt phép chia đa thức cho đa thức (đã sắp xếp) để tìm thương và dư.`,
      examplePattern: r`Thực hiện phép chia $(2x^3 - 3x^2 + x - 6) : (x - 2)$, tìm thương và dư.`,
      errors: [
        {
          slug: 'chia-so-mu',
          label: 'Chia số mũ thay vì trừ số mũ',
          wrongExample: r`$8x^6 : 2x^3 = 4x^2$`,
          tip: r`Chia hai lũy thừa cùng cơ số thì trừ số mũ: $x^{6 - 3} = x^3$, nên kết quả là $4x^3$.`,
        },
        {
          slug: 'tru-sai-dau-khi-chia',
          label: 'Trừ sai dấu ở từng bước của phép chia',
          wrongExample: r`$(2x^3 - 3x^2) - (2x^3 - 4x^2) = -7x^2$`,
          tip: r`Trừ thì đổi dấu cả $-4x^2$: $-3x^2 - (-4x^2) = x^2$.`,
        },
        {
          slug: 'quen-hang-tu-khuyet',
          label: 'Không chừa chỗ cho hạng tử khuyết khi đặt phép chia',
          wrongExample: r`Chia $x^3 - 1$ cho $x - 1$ mà không viết thành $x^3 + 0x^2 + 0x - 1$`,
          tip: r`Thêm các hạng tử có hệ số $0$ để các cột thẳng hàng; thương đúng là $x^2 + x + 1$.`,
        },
      ],
    },
  ],
}
