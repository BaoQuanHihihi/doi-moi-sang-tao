import type { TopicDef } from '../../types'

const r = String.raw

export const tinhChiaHet: TopicDef = {
  slug: 'tinh-chia-het',
  title: 'Tính chia hết trong tập hợp số tự nhiên',
  skills: [
    {
      slug: 'tinh-chat-chia-het',
      title: 'Xét tính chia hết của một tổng, một hiệu',
      description: r`Dùng tính chất: mọi số hạng chia hết cho $m$ thì tổng chia hết cho $m$; chỉ có đúng một số hạng không chia hết cho $m$ thì tổng không chia hết cho $m$.`,
      examplePattern: r`Không tính tổng, xét xem $42 + 56 + 15$ có chia hết cho $7$ không.`,
      errors: [
        {
          slug: 'hai-so-hang-khong-chia-het',
          label: 'Kết luận tổng không chia hết khi có hai số hạng không chia hết',
          wrongExample: r`$13$ và $8$ đều không chia hết cho $7$ nên $13 + 8$ không chia hết cho $7$`,
          tip: r`Tính chất chỉ dùng khi có đúng một số hạng không chia hết; thử lại: $13 + 8 = 21$ chia hết cho $7$.`,
        },
        {
          slug: 'suy-nguoc-tu-tong',
          label: 'Từ tổng chia hết suy ra từng số hạng chia hết',
          wrongExample: r`$15 + 6 = 21$ chia hết cho $7$ nên $15$ và $6$ chia hết cho $7$`,
          tip: r`Tính chất chỉ đi một chiều: từ các số hạng suy ra tổng, không suy ngược từ tổng ra từng số hạng.`,
        },
      ],
    },
    {
      slug: 'dau-hieu-2-5',
      title: 'Nhận biết số chia hết cho 2, cho 5',
      description: r`Dùng chữ số tận cùng để nhận biết số chia hết cho $2$, cho $5$, cho cả $2$ và $5$; tìm chữ số chưa biết.`,
      examplePattern: r`Thay dấu $*$ bởi chữ số thích hợp để $\overline{43*}$ chia hết cho cả $2$ và $5$.`,
      errors: [
        {
          slug: 'xet-chu-so-dau',
          label: 'Xét chữ số đầu hoặc tổng các chữ số thay vì chữ số tận cùng',
          wrongExample: r`$\overline{43*}$ chia hết cho $2$ vì $4$ là số chẵn`,
          tip: r`Dấu hiệu chia hết cho $2$ và cho $5$ chỉ nhìn chữ số tận cùng; khoanh tròn chữ số cuối trước khi xét.`,
        },
        {
          slug: 'quen-chu-so-0',
          label: 'Quên chữ số tận cùng 0',
          wrongExample: r`$\overline{43*}$ chia hết cho $5$ thì $* = 5$`,
          tip: r`Chia hết cho $5$ khi tận cùng là $0$ hoặc $5$; hỏi em đã thử chữ số $0$ chưa.`,
        },
      ],
    },
    {
      slug: 'dau-hieu-3-9',
      title: 'Nhận biết số chia hết cho 3, cho 9',
      description: r`Dùng tổng các chữ số để nhận biết số chia hết cho $3$, cho $9$; tìm chữ số chưa biết.`,
      examplePattern: r`Tìm chữ số $a$ để $\overline{5a7}$ chia hết cho $9$.`,
      errors: [
        {
          slug: 'xet-chu-so-tan-cung',
          label: 'Xét chữ số tận cùng như dấu hiệu chia hết cho 2, cho 5',
          wrongExample: r`$51$ không chia hết cho $3$ vì chữ số tận cùng là $1$`,
          tip: r`Với $3$ và $9$ phải cộng các chữ số: $5 + 1 = 6$ chia hết cho $3$ nên $51$ chia hết cho $3$.`,
        },
        {
          slug: 'chia-het-3-suy-ra-9',
          label: 'Cho rằng số chia hết cho 3 thì chia hết cho 9',
          wrongExample: r`$5 + 1 + 0 = 6$ chia hết cho $3$ nên $510$ chia hết cho $9$`,
          tip: r`Chia hết cho $9$ thì chia hết cho $3$, nhưng không có chiều ngược lại; với $9$, tổng các chữ số phải chia hết cho $9$.`,
        },
        {
          slug: 'bo-sot-chu-so',
          label: 'Tìm chữ số còn thiếu nhưng bỏ sót đáp án',
          wrongExample: r`$\overline{5a7}$ chia hết cho $3$ thì $a = 0$`,
          tip: r`Thử lần lượt $a$ từ $0$ đến $9$ với tổng $12 + a$ và liệt kê đủ: $a \in \{0; 3; 6; 9\}$.`,
        },
      ],
    },
    {
      slug: 'uoc-va-boi',
      title: 'Tìm tập hợp ước và bội của một số',
      description: r`Tìm tất cả các ước của một số; liệt kê các bội của một số trong phạm vi cho trước.`,
      examplePattern: r`Viết tập hợp Ư$(18)$ và tập hợp các bội của $6$ nhỏ hơn $40$.`,
      errors: [
        {
          slug: 'quen-uoc-1-va-chinh-no',
          label: 'Quên ước 1 hoặc chính số đó',
          wrongExample: r`Ư$(18) = \{2; 3; 6; 9\}$`,
          tip: r`Mọi số đều có ước $1$ và chính nó; tìm ước theo cặp: $1 \cdot 18$, $2 \cdot 9$, $3 \cdot 6$.`,
        },
        {
          slug: 'nham-uoc-va-boi',
          label: 'Nhầm ước với bội',
          wrongExample: r`Các bội của $6$ nhỏ hơn $40$ là $1; 2; 3; 6$`,
          tip: r`Bội của $6$ là $6$ nhân với $0, 1, 2, \ldots$; còn ước là số mà $6$ chia hết cho nó.`,
        },
        {
          slug: 'quen-boi-0',
          label: 'Quên số 0 khi liệt kê bội',
          wrongExample: r`Các bội của $6$ nhỏ hơn $40$ là $6; 12; 18; 24; 30; 36$`,
          tip: r`$0$ là bội của mọi số khác $0$ vì $0 = 6 \cdot 0$; liệt kê bắt đầu từ $0$.`,
        },
      ],
    },
    {
      slug: 'so-nguyen-to',
      title: 'Nhận biết số nguyên tố, hợp số',
      description: r`Phân biệt số nguyên tố (lớn hơn $1$, có đúng hai ước) và hợp số; biết $0$ và $1$ không là số nguyên tố, cũng không là hợp số.`,
      examplePattern: r`Trong các số $1; 2; 9; 17; 21; 29$, số nào là số nguyên tố?`,
      errors: [
        {
          slug: 'cho-1-la-so-nguyen-to',
          label: 'Cho rằng 1 là số nguyên tố',
          wrongExample: r`Các số nguyên tố là $1; 2; 17; 29$`,
          tip: r`Số nguyên tố phải lớn hơn $1$ và có đúng hai ước; $1$ chỉ có một ước.`,
        },
        {
          slug: 'so-le-la-so-nguyen-to',
          label: 'Cho rằng mọi số lẻ đều là số nguyên tố',
          wrongExample: r`$9$ và $21$ là số lẻ nên là số nguyên tố`,
          tip: r`Thử chia cho $3$, $5$, $7$: $9 = 3 \cdot 3$, $21 = 3 \cdot 7$ nên đều là hợp số.`,
        },
        {
          slug: 'so-2-la-hop-so',
          label: 'Cho rằng 2 là hợp số vì là số chẵn',
          wrongExample: r`$2$ là số chẵn nên là hợp số`,
          tip: r`$2$ chỉ có hai ước là $1$ và $2$ nên là số nguyên tố, và là số nguyên tố chẵn duy nhất.`,
        },
      ],
    },
    {
      slug: 'phan-tich-thua-so',
      title: 'Phân tích một số ra thừa số nguyên tố',
      description: r`Phân tích theo cột dọc hoặc sơ đồ cây, viết kết quả dưới dạng tích các lũy thừa với cơ số nguyên tố tăng dần.`,
      examplePattern: r`Phân tích $120$ ra thừa số nguyên tố.`,
      errors: [
        {
          slug: 'con-hop-so',
          label: 'Dừng lại khi vẫn còn thừa số là hợp số',
          wrongExample: r`$120 = 2^3 \cdot 15$`,
          tip: r`Kiểm tra từng thừa số: $15 = 3 \cdot 5$ vẫn tách được; chỉ dừng khi mọi thừa số đều nguyên tố: $120 = 2^3 \cdot 3 \cdot 5$.`,
        },
        {
          slug: 'dem-sai-so-mu',
          label: 'Đếm sai số lần xuất hiện của một thừa số',
          wrongExample: r`$120 = 2 \cdot 2 \cdot 2 \cdot 3 \cdot 5 = 2^2 \cdot 3 \cdot 5$`,
          tip: r`Gạch từng thừa số $2$ khi đếm: có ba số $2$ nên viết $2^3$; nhân lại để kiểm tra bằng $120$.`,
        },
      ],
    },
    {
      slug: 'ucln',
      title: 'Tìm ƯCLN và giải bài toán chia đều nhiều nhất',
      description: r`Tìm ƯCLN bằng cách phân tích ra thừa số nguyên tố (lấy thừa số chung với số mũ nhỏ nhất); vận dụng vào bài toán chia đều thành nhiều phần nhất.`,
      examplePattern: r`Có $36$ quyển vở và $60$ bút chì chia đều vào các phần quà. Chia được nhiều nhất bao nhiêu phần quà?`,
      errors: [
        {
          slug: 'ucln-lay-so-mu-lon-nhat',
          label: 'Lấy thừa số chung với số mũ lớn nhất (lẫn với BCNN)',
          wrongExample: r`$36 = 2^2 \cdot 3^2$, $60 = 2^2 \cdot 3 \cdot 5$ nên ƯCLN$(36, 60) = 2^2 \cdot 3^2 = 36$`,
          tip: r`ƯCLN lấy thừa số chung với số mũ nhỏ nhất: $2^2 \cdot 3 = 12$; số mũ lớn nhất là việc của BCNN.`,
        },
        {
          slug: 'ucln-lay-thua-so-rieng',
          label: 'Lấy cả thừa số riêng khi tìm ƯCLN',
          wrongExample: r`ƯCLN$(36, 60) = 2^2 \cdot 3 \cdot 5 = 60$`,
          tip: r`Chỉ lấy thừa số có mặt trong cả hai số; $5$ không có trong $36$ nên bỏ.`,
        },
        {
          slug: 'dung-bcnn-cho-bai-chia-deu',
          label: 'Dùng BCNN cho bài toán chia đều nhiều phần nhất',
          wrongExample: r`Số phần quà nhiều nhất là BCNN$(36, 60) = 180$`,
          tip: r`Số phần quà phải chia hết cả $36$ và $60$, tức là ước chung, nên dùng ƯCLN; $180$ phần thì mỗi phần chưa có nổi một quyển vở.`,
        },
      ],
    },
    {
      slug: 'bcnn',
      title: 'Tìm BCNN và giải bài toán lặp lại cùng lúc',
      description: r`Tìm BCNN bằng cách phân tích ra thừa số nguyên tố (lấy mọi thừa số chung và riêng với số mũ lớn nhất); vận dụng vào bài toán gặp lại, xếp hàng.`,
      examplePattern: r`Hai xe buýt cùng rời bến lúc $6$ giờ, cứ $12$ phút và $18$ phút lại có một chuyến. Sau ít nhất bao nhiêu phút hai xe lại cùng rời bến?`,
      errors: [
        {
          slug: 'bcnn-bang-tich',
          label: 'Lấy tích hai số làm BCNN',
          wrongExample: r`BCNN$(12, 18) = 12 \cdot 18 = 216$`,
          tip: r`Tích chỉ là một bội chung, chưa chắc nhỏ nhất; liệt kê bội của $18$: $18; 36$, và $36$ chia hết cho $12$ nên BCNN là $36$.`,
        },
        {
          slug: 'bcnn-lay-so-mu-nho-nhat',
          label: 'Lấy thừa số chung với số mũ nhỏ nhất (lẫn với ƯCLN)',
          wrongExample: r`$12 = 2^2 \cdot 3$, $18 = 2 \cdot 3^2$ nên BCNN$(12, 18) = 2 \cdot 3 = 6$`,
          tip: r`BCNN phải chia hết cho cả hai số nên không thể nhỏ hơn $18$; lấy số mũ lớn nhất: $2^2 \cdot 3^2 = 36$.`,
        },
      ],
    },
  ],
}
