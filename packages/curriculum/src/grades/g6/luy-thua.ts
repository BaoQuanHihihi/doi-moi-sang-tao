import type { TopicDef } from '../../types'

const r = String.raw

/** Tận dụng chủ đề “l6-luythua” của bản thử; các mã lỗi ở `tinh-gia-tri` và `so-sanh` đã được docs/05 tham chiếu. */
export const luyThua: TopicDef = {
  slug: 'luy-thua',
  title: 'Lũy thừa với số mũ tự nhiên',
  skills: [
    {
      slug: 'viet-luy-thua',
      title: 'Viết tích các thừa số bằng nhau dưới dạng lũy thừa',
      description: r`Viết gọn tích các thừa số bằng nhau thành $a^n$, chỉ ra cơ số và số mũ; viết một số thành lũy thừa của một số cho trước.`,
      examplePattern: r`Viết $5 \cdot 5 \cdot 5 \cdot 5$ dưới dạng một lũy thừa; viết $81$ dưới dạng lũy thừa của $3$.`,
      errors: [
        {
          slug: 'dem-sai-thua-so',
          label: 'Lấy số dấu nhân làm số mũ',
          wrongExample: r`$5 \cdot 5 \cdot 5 \cdot 5 = 5^3$`,
          tip: r`Số mũ là số thừa số, không phải số dấu nhân: đếm số chữ số $5$, được $4$.`,
        },
        {
          slug: 'viet-thanh-phep-nhan',
          label: 'Viết lũy thừa thành tích của cơ số và số mũ',
          wrongExample: r`$5 \cdot 5 \cdot 5 \cdot 5 = 5 \cdot 4$`,
          tip: r`$5 \cdot 4$ là phép nhân thường; lũy thừa viết số mũ nhỏ ở trên: $5^4$.`,
        },
        {
          slug: 'doi-cho-co-so-so-mu',
          label: 'Đổi chỗ cơ số và số mũ khi viết một số thành lũy thừa',
          wrongExample: r`$81 = 4^3$`,
          tip: r`Cơ số là thừa số lặp lại ($3$), số mũ là số lần lặp ($4$): $81 = 3 \cdot 3 \cdot 3 \cdot 3 = 3^4$.`,
        },
      ],
    },
    {
      slug: 'tinh-gia-tri',
      title: 'Tính giá trị của một lũy thừa',
      description: r`Tính giá trị lũy thừa có cơ số và số mũ nhỏ; dùng quy ước $a^1 = a$ và $a^0 = 1$ với $a \neq 0$.`,
      examplePattern: r`Tính $2^5$, $10^3$ và $7^0$.`,
      errors: [
        {
          slug: 'nham-voi-phep-nhan',
          label: 'Nhầm lũy thừa với phép nhân cơ số và số mũ (2⁵ = 10)',
          wrongExample: r`$2^5 = 2 \cdot 5 = 10$`,
          tip: r`Cho em viết $2^5 = 2 \cdot 2 \cdot 2 \cdot 2 \cdot 2$ trước khi tính, được $32$.`,
        },
        {
          slug: 'dao-co-so-so-mu',
          label: 'Đảo vai trò cơ số và số mũ (2⁵ = 5²)',
          wrongExample: r`$2^5 = 5^2 = 25$`,
          tip: r`Cơ số là số được nhân lặp lại: $2^5$ là năm số $2$ nhân với nhau, không phải hai số $5$.`,
        },
        {
          slug: 'cong-co-so-va-so-mu',
          label: 'Cộng cơ số với số mũ (2⁵ = 7)',
          wrongExample: r`$2^5 = 2 + 5 = 7$`,
          tip: r`Lũy thừa là phép nhân lặp: $2^3 = 2 \cdot 2 \cdot 2 = 8$, khác hẳn $2 + 3 = 5$.`,
        },
        {
          slug: 'quen-quy-uoc-mu-0-1',
          label: 'Quên quy ước a⁰ = 1 và a¹ = a',
          wrongExample: r`$7^0 = 0$; $7^1 = 1$`,
          tip: r`Nhắc quy ước: $a^0 = 1$ (với $a \neq 0$) và $a^1 = a$; kiểm bằng $7^2 : 7^2 = 7^0 = 1$.`,
        },
      ],
    },
    {
      slug: 'nhan-cung-co-so',
      title: 'Nhân hai lũy thừa cùng cơ số',
      description: r`Viết tích các lũy thừa cùng cơ số thành một lũy thừa: $a^m \cdot a^n = a^{m+n}$.`,
      examplePattern: r`Viết kết quả dưới dạng một lũy thừa: $3^4 \cdot 3^2$; $5 \cdot 5^3 \cdot 5^2$.`,
      errors: [
        {
          slug: 'cong-ca-co-so',
          label: 'Cộng hoặc nhân luôn cả cơ số (3⁴·3² = 6⁶)',
          wrongExample: r`$3^4 \cdot 3^2 = 6^6$`,
          tip: r`Giữ nguyên cơ số, chỉ cộng số mũ: $3^4 \cdot 3^2 = 3^{4+2} = 3^6$.`,
        },
        {
          slug: 'nhan-so-mu',
          label: 'Nhân số mũ thay vì cộng',
          wrongExample: r`$2^3 \cdot 2^4 = 2^{12}$`,
          tip: r`Kiểm chứng bằng số nhỏ: $2^2 \cdot 2^3 = 4 \cdot 8 = 32 = 2^5$, nên số mũ được cộng.`,
        },
        {
          slug: 'quen-so-mu-mot',
          label: 'Quên số mũ 1 của thừa số không ghi số mũ',
          wrongExample: r`$5 \cdot 5^3 \cdot 5^2 = 5^5$`,
          tip: r`Số $5$ đứng một mình chính là $5^1$; cộng cả số mũ $1$: $5^{1+3+2} = 5^6$.`,
        },
      ],
    },
    {
      slug: 'chia-cung-co-so',
      title: 'Chia hai lũy thừa cùng cơ số',
      description: r`Viết thương hai lũy thừa cùng cơ số thành một lũy thừa: $a^m : a^n = a^{m-n}$ với $a \neq 0$, $m \geq n$.`,
      examplePattern: r`Viết $7^8 : 7^3$ dưới dạng một lũy thừa; tính $10^5 : 10^2$.`,
      errors: [
        {
          slug: 'cong-so-mu-khi-chia',
          label: 'Cộng số mũ khi chia (lẫn với quy tắc nhân)',
          wrongExample: r`$7^8 : 7^3 = 7^{11}$`,
          tip: r`Nhân thì cộng, chia thì trừ số mũ; thử $2^3 : 2^1 = 8 : 2 = 4 = 2^2$.`,
        },
        {
          slug: 'chia-so-mu',
          label: 'Chia số mũ cho nhau',
          wrongExample: r`$2^6 : 2^2 = 2^3$`,
          tip: r`Thử lại bằng giá trị: $2^6 : 2^2 = 64 : 4 = 16 = 2^4$, nên phải trừ số mũ.`,
        },
        {
          slug: 'chia-ca-co-so',
          label: 'Chia luôn cả cơ số',
          wrongExample: r`$6^5 : 6^2 = 1^3$`,
          tip: r`Cơ số giữ nguyên, chỉ trừ số mũ: $6^5 : 6^2 = 6^3$.`,
        },
      ],
    },
    {
      slug: 'so-sanh',
      title: 'So sánh hai lũy thừa',
      description: r`So sánh hai lũy thừa bằng cách tính giá trị, hoặc đưa về cùng cơ số hay cùng số mũ.`,
      examplePattern: r`So sánh $3^4$ và $4^3$; so sánh $5^{12}$ và $5^{10}$.`,
      errors: [
        {
          slug: 'so-sanh-theo-so-mu',
          label: 'Cho rằng lũy thừa có số mũ lớn hơn thì lớn hơn (khi khác cơ số)',
          wrongExample: r`$2^{30} > 3^{20}$ vì $30 > 20$`,
          tip: r`Chỉ so số mũ khi cùng cơ số; thử $2^3 = 8 < 9 = 3^2$ dù $3 > 2$.`,
        },
        {
          slug: 'so-sanh-theo-co-so',
          label: 'Cho rằng lũy thừa có cơ số lớn hơn thì lớn hơn (khi khác số mũ)',
          wrongExample: r`$4^3 > 3^4$ vì $4 > 3$`,
          tip: r`Tính ra giá trị: $4^3 = 64$, $3^4 = 81$; khác cả cơ số lẫn số mũ thì không so theo một yếu tố.`,
        },
      ],
    },
    {
      slug: 'tim-so-mu',
      title: 'Tìm số mũ hoặc cơ số chưa biết',
      description: r`Tìm $n$ hoặc $x$ trong đẳng thức như $2^n = 64$, $x^2 = 49$, $3^{n+1} = 81$ bằng cách viết hai vế thành lũy thừa cùng cơ số hoặc cùng số mũ.`,
      examplePattern: r`Tìm số tự nhiên $n$, biết $2^n = 64$; $3^{n+1} = 81$.`,
      errors: [
        {
          slug: 'chia-cho-co-so',
          label: 'Lấy vế phải chia cho cơ số',
          wrongExample: r`$2^n = 64 \Rightarrow n = 64 : 2 = 32$`,
          tip: r`Viết $64$ thành lũy thừa của $2$: $64 = 2^6$, rồi so số mũ: $n = 6$.`,
        },
        {
          slug: 'quen-tru-phan-cong-them',
          label: 'Đồng nhất số mũ nhưng quên phần cộng thêm vào n',
          wrongExample: r`$3^{n+1} = 81 = 3^4 \Rightarrow n = 4$`,
          tip: r`So cả biểu thức số mũ: $n + 1 = 4$ nên $n = 3$; thay lại để kiểm tra.`,
        },
      ],
    },
    {
      slug: 'thu-tu-phep-tinh',
      title: 'Thực hiện dãy phép tính có lũy thừa',
      description: r`Tính biểu thức có lũy thừa theo thứ tự: ngoặc → lũy thừa → nhân, chia → cộng, trừ.`,
      examplePattern: r`Tính $5 \cdot 2^3 - 18 : 3^2$; $3^2 \cdot 3^3 : 3^4$.`,
      errors: [
        {
          slug: 'nhan-truoc-luy-thua',
          label: 'Nhân trước rồi mới nâng lên lũy thừa',
          wrongExample: r`$5 \cdot 2^3 = 10^3 = 1000$`,
          tip: r`Lũy thừa làm trước nhân, chia: $2^3 = 8$, rồi $5 \cdot 8 = 40$.`,
        },
        {
          slug: 'luy-thua-tung-so-hang',
          label: 'Nâng lũy thừa từng số hạng trong ngoặc',
          wrongExample: r`$(2 + 3)^2 = 2^2 + 3^2 = 13$`,
          tip: r`Có ngoặc thì tính trong ngoặc trước: $(2 + 3)^2 = 5^2 = 25$.`,
        },
      ],
    },
    {
      slug: 'bai-toan-thuc-te',
      title: 'Dùng lũy thừa trong bài toán tăng gấp đôi, gấp ba',
      description: r`Biểu diễn số lượng tăng gấp đôi, gấp ba sau mỗi bước bằng lũy thừa rồi tính.`,
      examplePattern: r`Một loại vi khuẩn cứ $1$ giờ lại nhân đôi. Từ $1$ con, sau $10$ giờ có bao nhiêu con?`,
      errors: [
        {
          slug: 'nhan-voi-so-buoc',
          label: 'Nhân với số bước thay vì nâng lũy thừa',
          wrongExample: r`Sau $10$ giờ có $2 \cdot 10 = 20$ con`,
          tip: r`Lập bảng vài giờ đầu: $1 \to 2 \to 4 \to 8$; mỗi giờ nhân thêm $2$, nên sau $10$ giờ là $2^{10} = 1024$ con.`,
        },
        {
          slug: 'lech-mot-buoc',
          label: 'Đếm lệch một bước (số mũ hơn hoặc kém 1)',
          wrongExample: r`Sau $10$ giờ có $2^{11}$ con`,
          tip: r`Lúc đầu có $1 = 2^0$ con, sau $1$ giờ là $2^1$, nên sau $10$ giờ là $2^{10}$ con.`,
        },
      ],
    },
  ],
}
